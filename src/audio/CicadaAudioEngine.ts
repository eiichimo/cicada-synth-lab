import { envelopeDuration, sanitizePatch } from '../dsp/parameters'
import {
  copyExperimentState,
  createExperimentState,
  resolveAudioRouting,
} from '../experiment/experimentState'
import type { ExperimentState } from '../types/experiment'
import type { CicadaPatch } from '../types/patch'
import { AuditionGate } from './AuditionGate'
import { ExciterModule } from './ExciterModule'
import { MasterModule } from './MasterModule'
import { ResonatorModule } from './ResonatorModule'
import { VcaModule } from './VcaModule'

export interface EngineState {
  audioReady: boolean
  voicing: boolean
}

type EngineListener = (state: EngineState) => void

export class CicadaAudioEngine {
  private context: AudioContext | null = null
  private exciter: ExciterModule | null = null
  private resonator: ResonatorModule | null = null
  private vca: VcaModule | null = null
  private auditionGate: AuditionGate | null = null
  private master: MasterModule | null = null
  private patch: CicadaPatch
  private experiment: ExperimentState
  private loopTimer: ReturnType<typeof setTimeout> | null = null
  private stateTimer: ReturnType<typeof setTimeout> | null = null
  private listeners = new Set<EngineListener>()
  private state: EngineState = { audioReady: false, voicing: false }

  constructor(initialPatch: CicadaPatch, initialExperiment = createExperimentState()) {
    this.patch = sanitizePatch(initialPatch)
    this.experiment = copyExperimentState(initialExperiment)
  }

  get analyser(): AnalyserNode | null {
    return this.master?.analyser ?? null
  }

  subscribe(listener: EngineListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => this.listeners.delete(listener)
  }

  async startAudio(): Promise<void> {
    if (!this.context) {
      const routing = resolveAudioRouting(this.experiment)
      this.context = new AudioContext({ latencyHint: 'interactive' })
      this.exciter = new ExciterModule(this.context, this.patch.exciter)
      this.resonator = new ResonatorModule(
        this.context,
        this.patch.resonator,
        routing.resonatorEnabled,
      )
      this.vca = new VcaModule(this.context, this.patch.lfo, routing)
      this.auditionGate = new AuditionGate(this.context)
      this.master = new MasterModule(this.context, this.patch.master)

      this.exciter.output.connect(this.resonator.input)
      this.resonator.output.connect(this.vca.input)
      this.vca.output.connect(this.auditionGate.input)
      this.auditionGate.output.connect(this.master.input)
    }

    await this.context.resume()
    this.setState({ audioReady: true })
  }

  setPatch(nextPatch: CicadaPatch): void {
    this.patch = sanitizePatch(nextPatch)
    this.exciter?.update(this.patch.exciter)
    this.resonator?.update(this.patch.resonator)
    this.vca?.updateLfo(this.patch.lfo)
    this.master?.update(this.patch.master)

    if (this.state.voicing && this.patch.envelope.loop) {
      this.scheduleNextLoop()
    }
  }

  setExperimentState(nextExperiment: ExperimentState): void {
    this.experiment = copyExperimentState(nextExperiment)
    const routing = resolveAudioRouting(this.experiment)
    this.resonator?.setProcessed(routing.resonatorEnabled)
    this.vca?.setRouting(routing)
  }

  async trigger(): Promise<void> {
    await this.startAudio()
    this.clearTimers()
    this.setState({ voicing: true })
    this.triggerCycle()
  }

  stop(): void {
    this.clearTimers()
    this.vca?.stop()
    this.auditionGate?.stop()
    this.setState({ voicing: false })
  }

  async suspend(): Promise<void> {
    this.stop()
    await this.context?.suspend()
    this.setState({ audioReady: false })
  }

  async dispose(): Promise<void> {
    this.clearTimers()
    this.exciter?.dispose()
    this.resonator?.dispose()
    this.vca?.dispose()
    this.auditionGate?.dispose()
    this.master?.dispose()
    await this.context?.close()
    this.listeners.clear()
  }

  private triggerCycle(): void {
    if (!this.vca) return
    const duration = envelopeDuration(this.patch.envelope)
    this.vca.trigger(this.patch.envelope)
    this.auditionGate?.trigger(duration)

    if (this.patch.envelope.loop) {
      this.scheduleNextLoop()
      return
    }

    this.stateTimer = setTimeout(() => {
      this.setState({ voicing: false })
    }, duration * 1000 + 30)
  }

  private scheduleNextLoop(): void {
    if (this.loopTimer) clearTimeout(this.loopTimer)
    this.loopTimer = setTimeout(() => {
      if (!this.state.voicing) return
      this.triggerCycle()
    }, envelopeDuration(this.patch.envelope) * 1000 + 80)
  }

  private clearTimers(): void {
    if (this.loopTimer) clearTimeout(this.loopTimer)
    if (this.stateTimer) clearTimeout(this.stateTimer)
    this.loopTimer = null
    this.stateTimer = null
  }

  private setState(update: Partial<EngineState>): void {
    this.state = { ...this.state, ...update }
    this.listeners.forEach((listener) => listener(this.state))
  }
}
