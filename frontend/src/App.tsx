import { useState } from 'react'
import axios from 'axios'
import { Loader2, Activity, ScanSearch } from 'lucide-react'
import PatientForm from './components/PatientForm'
import ImageUpload from './components/ImageUpload'
import ResultsDashboard from './components/ResultsDashboard'
import { buildApiUrl } from './lib/api'

type Step = 'clinical' | 'image' | 'results'

const STEPS: { id: Step; label: string; index: number }[] = [
  { id: 'clinical', label: 'Clinical Profile', index: 1 },
  { id: 'image',    label: 'CT Morphology',   index: 2 },
  { id: 'results',  label: 'Diagnostics',     index: 3 },
]

function App() {
  const [activeStep, setActiveStep] = useState<Step>('clinical')
  const [formData,   setFormData]   = useState<any>(null)
  const [result,     setResult]     = useState<any>(null)
  const [isLoading,  setIsLoading]  = useState(false)
  const [analysisMode, setAnalysisMode] = useState<'full' | 'image-only'>('full')

  const handlePatientSubmit = (data: any) => {
    setFormData(data)
    setAnalysisMode('full')
    setActiveStep('image')
  }

  const startImageOnlyMode = () => {
    setFormData(null)
    setAnalysisMode('image-only')
    setActiveStep('image')
  }

  const handleImageUpload = async (file: File) => {
    setIsLoading(true)
    const imagePayload    = new FormData()
    imagePayload.append('file', file)

    try {
      const imageRes = await axios.post(buildApiUrl('/analyze-image'), imagePayload)

      if (analysisMode === 'image-only' || !formData) {
        setResult({
          prediction: 'Image-Only Analysis',
          risk_score: 0,
          confidence: 0,
          clinical_mode: 'image-only',
          ...imageRes.data,
        })
      } else {
        const clinicalPayload = new FormData()
        Object.keys(formData).forEach(k => clinicalPayload.append(k, formData[k]))
        const clinicalRes = await axios.post(buildApiUrl('/predict'), clinicalPayload)
        setResult({ ...clinicalRes.data, ...imageRes.data, clinical_mode: 'full' })
      }

      setActiveStep('results')
    } catch (err) {
      console.error(err)
      alert('Analysis failed. Check that the backend API is running and reachable.')
    } finally {
      setIsLoading(false)
    }
  }

  const resetAnalysis = () => {
    setActiveStep('clinical')
    setFormData(null)
    setResult(null)
    setAnalysisMode('full')
  }

  const currentIdx = STEPS.findIndex(s => s.id === activeStep)

  return (
    <div className="scanline min-h-screen font-sans text-slate-200 overflow-x-hidden">

      {/* ── Header ────────────────────────────────────── */}
      <header className="relative z-20 w-full border-b border-white/[0.04] bg-[rgba(11,15,26,0.85)] backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">

          {/* Logo mark */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand/10 border border-brand/20 flex items-center justify-center">
              <Activity className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <span className="font-display italic text-white font-light tracking-tight text-lg leading-none">CKD</span>
              <span className="font-sans font-semibold text-blue-400 text-lg leading-none ml-1">Predict</span>
            </div>
          </div>

          {/* Step indicator (header) */}
          {!isLoading && activeStep !== 'results' && (
            <div className="hidden md:flex items-center gap-1">
              {STEPS.map((step, i) => {
                const done    = i < currentIdx
                const active  = i === currentIdx
                const pending = i > currentIdx
                return (
                  <div key={step.id} className="flex items-center gap-1">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      active  ? 'bg-blue-500/15 text-blue-300 border border-blue-500/25' :
                      done    ? 'text-slate-400 border border-transparent' :
                                'text-slate-600 border border-transparent'
                    }`}>
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                        done   ? 'bg-blue-500/30 text-blue-300' :
                        active ? 'bg-blue-500 text-white' :
                                 'bg-slate-800 text-slate-500'
                      }`}>
                        {done ? '✓' : step.index}
                      </span>
                      {step.label}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`w-6 h-px mx-1 ${done ? 'bg-blue-500/40' : 'bg-white/[0.06]'}`} />
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Status pill */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/8 border border-emerald-500/15">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
            </span>
            <span className="label-mono text-emerald-400">System Online</span>
          </div>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────── */}
      {activeStep === 'clinical' && !isLoading && (
        <div className="relative z-10 max-w-6xl mx-auto px-6 pt-14 pb-10">
          <div className="max-w-2xl animate-fade-up">
            <p className="label-mono text-blue-400/70 mb-4">Clinical Intelligence Platform · v2.0</p>
            <h1 className="font-display font-light text-5xl md:text-6xl text-white leading-[1.1] tracking-tight mb-4">
              Kidney Disease<br />
              <em className="text-blue-400 font-light not-italic">Risk Assessment</em>
            </h1>
            <p className="text-slate-400 text-base leading-relaxed max-w-lg">
              Multi-modal diagnostic engine combining biochemical markers with automated CT morphology analysis for high-precision CKD stratification.
            </p>
            <div className="mt-6">
              <button
                onClick={startImageOnlyMode}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-300 transition-colors hover:bg-blue-500/15 hover:text-white"
              >
                <ScanSearch className="h-4 w-4" />
                Scan Image Only
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Main ──────────────────────────────────────── */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 pb-24">

        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[52vh] gap-8">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-2xl animate-pulse scale-150" />
              <div className="relative w-20 h-20 rounded-full border border-blue-500/20 bg-blue-500/8 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="font-display font-light text-2xl text-white">Processing Analysis</h3>
              <p className="text-slate-500 text-sm font-mono">Running segmentation algorithms · Evaluating biomarkers</p>
            </div>
            {/* Fake progress steps */}
            <div className="space-y-2 w-full max-w-xs">
              {['Clinical model inference', 'CT image segmentation', 'Anomaly detection', 'Generating report'].map((label, i) => (
                <div key={label} className="flex items-center gap-3">
                  <Loader2 className="w-3 h-3 text-blue-500/60 animate-spin flex-shrink-0" style={{ animationDelay: `${i * 0.3}s` }} />
                  <span className="label-mono text-slate-500">{label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeStep === 'clinical' && (
              <div className="animate-fade-up delay-200">
                <PatientForm onSubmit={handlePatientSubmit} />
              </div>
            )}

            {activeStep === 'image' && (
              <div className="space-y-6 animate-fade-up">
                <div className="pt-10">
                  <p className="label-mono text-blue-400/70 mb-3">
                    {analysisMode === 'image-only' ? 'Image-only mode' : 'Step 2 of 3'}
                  </p>
                  <h2 className="font-display font-light text-4xl text-white mb-2">CT Morphology</h2>
                  <p className="text-slate-400 text-sm max-w-sm">
                    {analysisMode === 'image-only'
                      ? 'Upload an abdominal CT slice to generate segmentation, pathology mask, and heatmap without clinical prediction.'
                      : 'Upload an abdominal CT slice for structural analysis and localized anomaly detection.'}
                  </p>
                </div>
                <ImageUpload
                  onUpload={handleImageUpload}
                  actionLabel={analysisMode === 'image-only' ? 'Run Scan Analysis' : 'Run Image Analysis'}
                />
                {analysisMode === 'full' ? (
                  <button
                    onClick={() => setActiveStep('clinical')}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors"
                  >
                    ← Modify clinical data
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setAnalysisMode('full')
                      setActiveStep('clinical')
                    }}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors"
                  >
                    ← Back to full assessment
                  </button>
                )}
              </div>
            )}

            {activeStep === 'results' && (
              <ResultsDashboard result={result} onReset={resetAnalysis} />
            )}
          </>
        )}
      </main>

      {/* ── Footer ────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/[0.04] py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <span className="label-mono text-slate-600">© 2026 Advanced MedAI Systems · For clinical research use only</span>
          <div className="flex gap-6">
            {['Privacy Protocol', 'Documentation', 'System Status'].map(l => (
              <span key={l} className="label-mono text-slate-600 hover:text-blue-400 cursor-pointer transition-colors">{l}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
