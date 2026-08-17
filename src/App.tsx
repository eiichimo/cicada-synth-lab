import { useEffect, useState } from 'react'
import {
  CircleStop,
  FlaskConical,
  Pause,
  Play,
  Power,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { CicadaAudioEngine, type EngineState } from './audio/CicadaAudioEngine'
import { ExperimentConsole } from './components/ExperimentConsole'
import { ExperimentFlow } from './components/ExperimentFlow'
import { ModuleExperimentControls } from './components/ModuleExperimentControls'
import { ModulePanel } from './components/ModulePanel'
import { ParameterControl } from './components/ParameterControl'
import { SignalArrow } from './components/SignalArrow'
import { Toggle } from './components/Toggle'
import { Visualizer } from './components/Visualizer'
import { WaveformControl } from './components/WaveformControl'
import { clonePatch, PRESETS } from './data/presets'
import { PARAMETER_LIMITS } from './dsp/parameters'
import {
  activateComparisonSlot,
  calculateSignalFlow,
  createComparisonState,
  createExperimentState,
  markComparisonModified,
  recallComparisonSlot,
  saveComparisonSlot,
  toggleBypass,
  toggleSolo,
} from './experiment/experimentState'
import type {
  BypassableModuleId,
  ComparisonSlot,
  ExperimentModuleId,
} from './types/experiment'
import type { CicadaPatch } from './types/patch'

const INITIAL_ENGINE_STATE: EngineState = { audioReady: false, voicing: false }

export default function App() {
  const [patch, setPatch] = useState<CicadaPatch>(() => clonePatch())
  const [presetId, setPresetId] = useState(PRESETS[0].id)
  const [engineState, setEngineState] = useState(INITIAL_ENGINE_STATE)
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)
  const [audioError, setAudioError] = useState('')
  const [experiment, setExperiment] = useState(createExperimentState)
  const [comparison, setComparison] = useState(createComparisonState)
  const [engine] = useState(
    () => new CicadaAudioEngine(clonePatch(), createExperimentState()),
  )

  useEffect(() => engine.subscribe(setEngineState), [engine])

  useEffect(() => {
    engine.setPatch(patch)
  }, [engine, patch])

  useEffect(() => {
    engine.setExperimentState(experiment)
  }, [engine, experiment])

  useEffect(
    () => () => {
      void engine.dispose()
    },
    [engine],
  )

  const startAudio = async () => {
    try {
      await engine.startAudio()
      setAnalyser(engine.analyser)
      setAudioError('')
    } catch {
      setAudioError('Audio could not be started in this browser.')
    }
  }

  const trigger = async () => {
    try {
      await engine.trigger()
      setAnalyser(engine.analyser)
      setAudioError('')
    } catch {
      setAudioError('Audio could not be started in this browser.')
    }
  }

  const selectPreset = (id: string) => {
    const preset = PRESETS.find((candidate) => candidate.id === id)
    if (!preset) return
    setPresetId(id)
    setPatch(clonePatch(preset.patch))
  }

  const updateSection = <Section extends keyof CicadaPatch>(
    section: Section,
    update: Partial<CicadaPatch[Section]>,
  ) => {
    setPresetId('custom')
    setPatch((current) => ({
      ...current,
      [section]: { ...current[section], ...update },
    }))
  }

  const toggleModuleBypass = (module: BypassableModuleId) => {
    setExperiment((current) => toggleBypass(current, module))
    setComparison((current) => markComparisonModified(current))
  }

  const toggleModuleSolo = (module: ExperimentModuleId) => {
    setExperiment((current) => toggleSolo(current, module))
    setComparison((current) => markComparisonModified(current))
  }

  const storeComparison = (slot: ComparisonSlot) => {
    setComparison((current) => saveComparisonSlot(current, slot, experiment))
  }

  const selectComparison = (slot: ComparisonSlot) => {
    const snapshot = recallComparisonSlot(comparison, slot)
    if (!snapshot) {
      storeComparison(slot)
      return
    }

    setExperiment(snapshot)
    setComparison((current) => activateComparisonSlot(current, slot))
  }

  const limits = PARAMETER_LIMITS
  const currentFlow = calculateSignalFlow(experiment)
  const displayState = (module: ExperimentModuleId) => {
    const node = currentFlow.nodes.find((candidate) => candidate.id === module)
    if (!node) return { state: 'active' as const, label: 'ACTIVE' }
    if (node.isSolo) {
      return {
        state: 'solo' as const,
        label: node.state === 'bypassed' ? 'SOLO / BYPASS' : 'SOLO PATH',
      }
    }
    if (node.state === 'bypassed') {
      return {
        state: 'bypassed' as const,
        label: node.bypassReason === 'solo' ? 'SOLO SKIP' : 'BYPASSED',
      }
    }
    if (node.state === 'excluded') return { state: 'excluded' as const, label: 'OUT OF PATH' }
    return { state: 'active' as const, label: 'ACTIVE' }
  }
  const exciterState = displayState('exciter')
  const resonatorState = displayState('resonator')
  const envelopeState = displayState('envelope')
  const lfoState = displayState('lfo')
  const envelopeFlowNode = currentFlow.nodes.find((node) => node.id === 'envelope')
  const lfoFlowNode = currentFlow.nodes.find((node) => node.id === 'lfo')
  const specimenSrc = `${import.meta.env.BASE_URL}assets/cicada-specimen.webp`

  return (
    <div className="app-shell">
      <header className="lab-header">
        <div className="lab-header__identity">
          <div className="lab-header__mark" aria-hidden="true">
            <FlaskConical size={21} strokeWidth={1.7} />
          </div>
          <div>
            <p>CICADA ACOUSTICS / APPARATUS 01</p>
            <h1>CICADA SYNTH LAB</h1>
          </div>
        </div>
        <div className="lab-header__specimen">
          <div>
            <span>SPECIMEN</span>
            <strong>TYMBAL MODEL</strong>
            <small>PHASE 01.5 / ROUTING STUDY</small>
          </div>
          <img src={specimenSrc} alt="Scientific illustration of a cicada specimen" />
        </div>
      </header>

      <main>
        <section className="command-deck" aria-label="Audio and patch controls">
          <label className="preset-control">
            <span>EXPERIMENT</span>
            <select value={presetId} onChange={(event) => selectPreset(event.currentTarget.value)}>
              {presetId === 'custom' && <option value="custom">Custom Patch</option>}
              {PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                </option>
              ))}
            </select>
          </label>

          <div className="transport" aria-label="Transport">
            <button
              type="button"
              className={`button button--power ${engineState.audioReady ? 'is-active' : ''}`}
              onClick={startAudio}
            >
              <Power size={17} aria-hidden="true" />
              <span>START AUDIO</span>
            </button>
            <button type="button" className="button button--call" onClick={trigger}>
              <Play size={17} fill="currentColor" aria-hidden="true" />
              <span>CALL</span>
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => engine.stop()}
              title="Stop call"
              aria-label="Stop call"
            >
              <CircleStop size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => void engine.suspend()}
              title="Stop audio"
              aria-label="Stop audio"
            >
              <Pause size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="master-control">
            <button
              type="button"
              className={`icon-button ${patch.master.muted ? 'is-muted' : ''}`}
              onClick={() => updateSection('master', { muted: !patch.master.muted })}
              title={patch.master.muted ? 'Unmute' : 'Mute'}
              aria-label={patch.master.muted ? 'Unmute' : 'Mute'}
            >
              {patch.master.muted ? (
                <VolumeX size={19} aria-hidden="true" />
              ) : (
                <Volume2 size={19} aria-hidden="true" />
              )}
            </button>
            <ParameterControl
              label="MASTER"
              value={patch.master.volume}
              min={limits.masterVolume.min}
              max={limits.masterVolume.max}
              step={0.01}
              decimals={2}
              onChange={(volume) => updateSection('master', { volume })}
            />
          </div>

          <div className="engine-indicator" role="status">
            <span
              className={`status-lamp ${engineState.audioReady ? 'is-ready' : ''} ${engineState.voicing ? 'is-active' : ''}`}
              aria-hidden="true"
            />
            <div>
              <span>ENGINE</span>
              <strong>
                {engineState.voicing ? 'CALLING' : engineState.audioReady ? 'READY' : 'STANDBY'}
              </strong>
            </div>
          </div>
        </section>

        {audioError && <p className="audio-error">{audioError}</p>}

        <ExperimentConsole
          experiment={experiment}
          comparison={comparison}
          onSelect={selectComparison}
          onStore={storeComparison}
        />

        <section className="routing-strip" aria-label="Signal flow">
          <span>SIGNAL FLOW</span>
          <div aria-hidden="true" />
          <code>{currentFlow.summary}</code>
        </section>

        <ExperimentFlow flow={currentFlow} />

        <div className="signal-flow">
          <ModulePanel
            id="exciter-heading"
            index="01"
            title="EXCITER"
            subtitle="TYMBAL IMPULSE ARRAY"
            tone="source"
            state={exciterState.state}
            stateLabel={exciterState.label}
          >
            <ModuleExperimentControls
              module="exciter"
              solo={experiment.solo === 'exciter'}
              onToggleSolo={toggleModuleSolo}
            />
            <ParameterControl
              label="PULSE RATE"
              value={patch.exciter.rate}
              min={limits.exciterRate.min}
              max={limits.exciterRate.max}
              step={1}
              unit="Hz"
              scale="log"
              onChange={(rate) => updateSection('exciter', { rate })}
            />
            <ParameterControl
              label="PULSE LEVEL"
              value={patch.exciter.level}
              min={limits.exciterLevel.min}
              max={limits.exciterLevel.max}
              step={0.01}
              decimals={2}
              onChange={(level) => updateSection('exciter', { level })}
            />
            <ParameterControl
              label="IMPULSE WIDTH"
              value={patch.exciter.pulseWidth}
              min={limits.pulseWidth.min}
              max={limits.pulseWidth.max}
              step={0.01}
              decimals={2}
              unit="ms"
              scale="log"
              onChange={(pulseWidth) => updateSection('exciter', { pulseWidth })}
            />
            <ParameterControl
              label="JITTER"
              value={patch.exciter.jitter}
              min={limits.jitter.min}
              max={limits.jitter.max}
              step={0.001}
              decimals={3}
              onChange={(jitter) => updateSection('exciter', { jitter })}
            />
          </ModulePanel>

          <SignalArrow label="Exciter to resonator" />

          <ModulePanel
            id="resonator-heading"
            index="02"
            title="RESONATOR"
            subtitle="ABDOMINAL CAVITY / BP-1"
            tone="filter"
            state={resonatorState.state}
            stateLabel={resonatorState.label}
          >
            <ModuleExperimentControls
              module="resonator"
              solo={experiment.solo === 'resonator'}
              bypassed={experiment.bypass.resonator}
              onToggleSolo={toggleModuleSolo}
              onToggleBypass={toggleModuleBypass}
            />
            <ParameterControl
              label="CENTER FREQUENCY"
              value={patch.resonator.frequency}
              min={limits.resonatorFrequency.min}
              max={limits.resonatorFrequency.max}
              step={5}
              unit="Hz"
              scale="log"
              onChange={(frequency) => updateSection('resonator', { frequency })}
            />
            <ParameterControl
              label="Q / SELECTIVITY"
              value={patch.resonator.q}
              min={limits.resonatorQ.min}
              max={limits.resonatorQ.max}
              step={0.1}
              decimals={1}
              onChange={(q) => updateSection('resonator', { q })}
            />
            <ParameterControl
              label="RESONANCE GAIN"
              value={patch.resonator.gain}
              min={limits.resonatorGain.min}
              max={limits.resonatorGain.max}
              step={0.01}
              decimals={2}
              onChange={(gain) => updateSection('resonator', { gain })}
            />
            <div className="resonator-slots" aria-label="Resonator bank status">
              <span className="is-patched">BP-1 PATCHED</span>
              <span>BP-2 RESERVED</span>
            </div>
          </ModulePanel>

          <SignalArrow label="Resonator to VCA" />

          <div className="vca-stack">
            <ModulePanel
              id="vca-heading"
              index="05"
              title="VCA"
              subtitle="DUAL CONTROL GAIN"
              tone="output"
            >
              <div className="vca-routing">
                <div>
                  <span>LFO CV</span>
                  <strong>
                    {lfoFlowNode?.state === 'active'
                      ? `${Math.round(patch.lfo.depth * 100)}%`
                      : 'DRY'}
                  </strong>
                </div>
                <div className="vca-routing__merge" aria-hidden="true">
                  <span />
                  <i />
                  <span />
                </div>
                <div>
                  <span>ENV CV</span>
                  <strong>
                    {envelopeFlowNode?.state === 'active'
                      ? patch.envelope.loop
                        ? 'LOOP'
                        : 'AHR'
                      : 'DRY'}
                  </strong>
                </div>
              </div>
            </ModulePanel>
            <SignalArrow label="VCA to master output" />
            <div className="output-node">
              <Volume2 size={21} aria-hidden="true" />
              <div>
                <span>MASTER / OUT</span>
                <strong>{patch.master.muted ? 'MUTED' : `${Math.round(patch.master.volume * 100)}%`}</strong>
              </div>
            </div>
          </div>
        </div>

        <section className="modulation-section" aria-label="VCA control sources">
          <div className="modulation-route" aria-hidden="true">
            <span>LFO</span>
            <i />
            <b>VCA CONTROL</b>
            <i />
            <span>ENV</span>
          </div>
          <div className="modulation-grid">
            <ModulePanel
              id="lfo-heading"
              index="03"
              title="LFO"
              subtitle="GROUPING OSCILLATOR"
              tone="control"
              state={lfoState.state}
              stateLabel={lfoState.label}
            >
              <ModuleExperimentControls
                module="lfo"
                solo={experiment.solo === 'lfo'}
                bypassed={experiment.bypass.lfo}
                onToggleSolo={toggleModuleSolo}
                onToggleBypass={toggleModuleBypass}
              />
              <WaveformControl
                value={patch.lfo.waveform}
                onChange={(waveform) => updateSection('lfo', { waveform })}
              />
              <ParameterControl
                label="MODULATION RATE"
                value={patch.lfo.rate}
                min={limits.lfoRate.min}
                max={limits.lfoRate.max}
                step={0.1}
                decimals={1}
                unit="Hz"
                scale="log"
                onChange={(rate) => updateSection('lfo', { rate })}
              />
              <ParameterControl
                label="DEPTH"
                value={patch.lfo.depth}
                min={limits.lfoDepth.min}
                max={limits.lfoDepth.max}
                step={0.01}
                decimals={2}
                onChange={(depth) => updateSection('lfo', { depth })}
              />
            </ModulePanel>

            <ModulePanel
              id="envelope-heading"
              index="04"
              title="ENVELOPE"
              subtitle="SINGLE CALL CONTOUR"
              tone="control"
              state={envelopeState.state}
              stateLabel={envelopeState.label}
            >
              <ModuleExperimentControls
                module="envelope"
                solo={experiment.solo === 'envelope'}
                bypassed={experiment.bypass.envelope}
                onToggleSolo={toggleModuleSolo}
                onToggleBypass={toggleModuleBypass}
              />
              <ParameterControl
                label="ATTACK"
                value={patch.envelope.attack}
                min={limits.attack.min}
                max={limits.attack.max}
                step={0.01}
                decimals={2}
                unit="s"
                scale="log"
                onChange={(attack) => updateSection('envelope', { attack })}
              />
              <ParameterControl
                label="HOLD"
                value={patch.envelope.hold}
                min={limits.hold.min}
                max={limits.hold.max}
                step={0.05}
                decimals={2}
                unit="s"
                scale="log"
                onChange={(hold) => updateSection('envelope', { hold })}
              />
              <ParameterControl
                label="RELEASE"
                value={patch.envelope.release}
                min={limits.release.min}
                max={limits.release.max}
                step={0.01}
                decimals={2}
                unit="s"
                scale="log"
                onChange={(release) => updateSection('envelope', { release })}
              />
              <Toggle
                label="REPEAT CALL"
                checked={patch.envelope.loop}
                onChange={(loop) => updateSection('envelope', { loop })}
              />
            </ModulePanel>
          </div>
        </section>

        <Visualizer analyser={analyser} active={engineState.voicing && !patch.master.muted} />
      </main>

      <footer className="lab-footer">
        <span>CSL / MODEL 0.1.5</span>
        <span>WEB AUDIO SIGNAL LABORATORY</span>
        <span>48 kHz NOMINAL</span>
      </footer>
    </div>
  )
}
