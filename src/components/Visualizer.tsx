import { useEffect, useRef, useState } from 'react'
import { Activity, BarChart3 } from 'lucide-react'

type VisualizerMode = 'waveform' | 'spectrum'

interface VisualizerProps {
  analyser: AnalyserNode | null
  active: boolean
}

export function Visualizer({ analyser, active }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<VisualizerMode>('waveform')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return

    let frame = 0
    const timeData = new Uint8Array(analyser?.fftSize ?? 2048)
    const frequencyData = new Uint8Array(analyser?.frequencyBinCount ?? 1024)

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(rect.width * ratio))
      canvas.height = Math.max(1, Math.round(rect.height * ratio))
    }

    const drawGrid = (width: number, height: number) => {
      context.strokeStyle = 'rgba(156, 184, 152, 0.14)'
      context.lineWidth = 1
      for (let index = 1; index < 8; index += 1) {
        const x = (width / 8) * index
        context.beginPath()
        context.moveTo(x, 0)
        context.lineTo(x, height)
        context.stroke()
      }
      for (let index = 1; index < 4; index += 1) {
        const y = (height / 4) * index
        context.beginPath()
        context.moveTo(0, y)
        context.lineTo(width, y)
        context.stroke()
      }
    }

    const draw = () => {
      const width = canvas.width
      const height = canvas.height
      context.clearRect(0, 0, width, height)
      context.fillStyle = '#17201c'
      context.fillRect(0, 0, width, height)
      drawGrid(width, height)

      context.strokeStyle = active ? '#b9d276' : '#657266'
      context.fillStyle = 'rgba(185, 210, 118, 0.42)'
      context.lineWidth = Math.max(1.5, width / 800)

      if (mode === 'waveform') {
        if (analyser) analyser.getByteTimeDomainData(timeData)
        else timeData.fill(128)

        context.beginPath()
        timeData.forEach((sample, index) => {
          const x = (index / Math.max(1, timeData.length - 1)) * width
          const y = (sample / 255) * height
          if (index === 0) context.moveTo(x, y)
          else context.lineTo(x, y)
        })
        context.stroke()
      } else {
        if (analyser) analyser.getByteFrequencyData(frequencyData)
        else frequencyData.fill(0)

        const visibleBins = Math.floor(frequencyData.length * 0.72)
        const barWidth = width / visibleBins
        for (let index = 0; index < visibleBins; index += 1) {
          const magnitude = frequencyData[index] / 255
          const barHeight = magnitude * height * 0.92
          context.fillRect(index * barWidth, height - barHeight, Math.max(1, barWidth), barHeight)
        }
      }

      frame = requestAnimationFrame(draw)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    draw()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [active, analyser, mode])

  return (
    <section className="scope" aria-label="Output analyser">
      <div className="scope__topline">
        <div className="scope__title">
          <span className={`status-lamp ${active ? 'is-active' : ''}`} aria-hidden="true" />
          <span>OUTPUT ANALYSER</span>
        </div>
        <div className="scope__tabs" role="tablist" aria-label="Analyser mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'waveform'}
            onClick={() => setMode('waveform')}
            title="Waveform"
          >
            <Activity size={16} aria-hidden="true" />
            <span>WAVE</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'spectrum'}
            onClick={() => setMode('spectrum')}
            title="Spectrum"
          >
            <BarChart3 size={16} aria-hidden="true" />
            <span>FFT</span>
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} />
      <div className="scope__scale" aria-hidden="true">
        <span>0</span>
        <span>{mode === 'waveform' ? 'TIME' : 'FREQUENCY'}</span>
        <span>{mode === 'waveform' ? '20 ms' : '10 kHz'}</span>
      </div>
    </section>
  )
}
