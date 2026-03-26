import React, { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ShieldCheck,
  Activity,
  LayoutGrid,
  Search,
  Layers,
  ImageOff,
  RotateCcw,
  TrendingUp,
} from 'lucide-react'

interface PredictionResult {
  prediction?: string
  risk_score?: number
  confidence?: number
  clinical_mode?: 'full' | 'image-only'
  segmented_image_url?: string
  mask_image_url?: string
  heatmap_image_url?: string
  abnormal_detected?: boolean
}

const ResultsDashboard = ({
  result,
  onReset,
}: {
  result: PredictionResult | null
  onReset: () => void
}) => {
  const [viewMode, setViewMode] = useState<'default' | 'heatmap'>('default')
  const [imageError, setImageError] = useState(false)
  const [barWidth, setBarWidth] = useState(0)
  const [language, setLanguage] = useState<'en' | 'ta'>('en')

  useEffect(() => {
    if (result) {
      const t = setTimeout(() => setBarWidth((result.risk_score ?? 0) * 100), 200)
      return () => clearTimeout(t)
    }
  }, [result])

  if (!result) return null

  const riskScore = result.risk_score ?? 0
  const confidence = result.confidence ?? 0
  const isImageOnly = result.clinical_mode === 'image-only'
  const isHighRisk = riskScore > 0.5 || result.abnormal_detected
  const riskPct = (riskScore * 100).toFixed(1)
  const confidencePct = (confidence * 100).toFixed(0)
  const showFallback = viewMode === 'heatmap' && (imageError || !result.heatmap_image_url)
  const morphologyLabel = result.abnormal_detected ? 'Atypical' : 'Normal'
  const englishScanFinding = result.abnormal_detected
    ? 'localized structural irregularities'
    : 'no obvious structural irregularities'
  const tamilScanFinding = result.abnormal_detected
    ? 'உள்ளூர் அமைப்பு மாற்றங்கள்'
    : 'பெரிய கட்டமைப்பு மாற்றங்கள் எதுவும் தெளிவாக இல்லை'

  const englishInterpretation = isImageOnly
    ? [
        'This result was generated using scan-image analysis only. No blood, urine, or patient clinical values were included in this report.',
        `Morphology status is ${morphologyLabel}. The image pipeline detected ${englishScanFinding}, which suggests the scan may need closer clinical review.`,
        'This is a structural imaging signal, not a confirmed diagnosis. Final interpretation should be correlated with symptoms, laboratory values, and clinician review.',
      ]
    : [
        `Clinical model output is ${result.prediction ?? 'Analysis Complete'} with a risk index of ${riskPct}% and confidence of ${confidencePct}%.`,
        `Imaging morphology is ${morphologyLabel}. The scan analysis detected ${englishScanFinding}, which means the scan ${result.abnormal_detected ? 'contains findings that deserve follow-up' : 'does not add major visual concern in this run'}.`,
        `Combined interpretation: ${riskScore > 0.5 ? 'clinical markers are concerning' : 'clinical markers are currently less suggestive of CKD'}, while the scan ${result.abnormal_detected ? 'still shows image features that should be reviewed carefully' : 'appears comparatively stable in this pipeline'}.`,
      ]

  const tamilInterpretation = isImageOnly
    ? [
        'இந்த அறிக்கை scan image analysis மட்டும் பயன்படுத்தி உருவாக்கப்பட்டது. ரத்தம், சிறுநீர், அல்லது clinical values இதில் சேர்க்கப்படவில்லை.',
        `Morphology நிலை ${result.abnormal_detected ? 'Atypical' : 'Normal'}. scan-ல் ${tamilScanFinding} கண்டறியப்பட்டுள்ளன. அதனால் இந்த scan-ஐ மேலும் மருத்துவ ரீதியாக பரிசோதிக்க வேண்டியிருக்கலாம்.`,
        'இது நோயை உறுதிப்படுத்தும் இறுதி diagnosis அல்ல. Lab reports, symptoms, மற்றும் மருத்துவர் மதிப்பீடு சேர்த்து பார்த்த பிறகே இறுதி முடிவு சொல்ல வேண்டும்.',
      ]
    : [
        `Clinical model result ${result.prediction ?? 'Analysis Complete'} என்று வந்துள்ளது. Risk index ${riskPct}% மற்றும் confidence ${confidencePct}% ஆக உள்ளது.`,
        `Imaging morphology ${result.abnormal_detected ? 'Atypical' : 'Normal'}. scan analysis-ல் ${tamilScanFinding} கண்டறியப்பட்டுள்ளன. அதனால் ${result.abnormal_detected ? 'இந்த scan-ஐ மருத்துவர் மேலும் கவனமாக மதிப்பிட வேண்டியிருக்கலாம்' : 'இந்த scan-ல் மிக முக்கியமான visual concern தெரியவில்லை'}.`,
        `ஒருங்கிணைந்த விளக்கம்: ${riskScore > 0.5 ? 'clinical markers கவனம் தேவை என்பதை சுட்டிக்காட்டுகின்றன' : 'clinical markers தற்போது CKD-ஐ அதிகமாக சுட்டிக்காட்டவில்லை'}, ஆனால் scan ${result.abnormal_detected ? 'மேலும் follow-up தேவைப்படக்கூடிய features-ஐ காட்டுகிறது' : 'இந்த run-ல் பெரிய visual concern ஒன்றையும் காட்டவில்லை'}.`,
      ]

  const interpretationLines = language === 'en' ? englishInterpretation : tamilInterpretation

  const riskColor = isHighRisk
    ? {
        text: 'text-red-400',
        border: 'border-red-500/25',
        bg: 'bg-red-500/10',
        bar: 'from-red-500 to-rose-400',
        glow: 'shadow-[0_0_30px_rgba(239,68,68,0.15)]',
      }
    : {
        text: 'text-emerald-400',
        border: 'border-emerald-500/25',
        bg: 'bg-emerald-500/10',
        bar: 'from-emerald-500 to-teal-400',
        glow: 'shadow-[0_0_30px_rgba(52,211,153,0.15)]',
      }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 animate-fade-up">
      <div className="pt-10 mb-8 flex items-end justify-between">
        <div>
          <p className="label-mono text-blue-400/70 mb-2">Analysis Complete</p>
          <h2 className="font-display font-light text-4xl text-white">Diagnostic Report</h2>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] text-slate-400 hover:text-white text-sm font-medium transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Assessment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        <div className={`md:col-span-2 glass rounded-2xl p-7 flex flex-col items-center text-center ${riskColor.glow}`}>
          <div className={`w-16 h-16 rounded-2xl ${riskColor.bg} border ${riskColor.border} flex items-center justify-center mb-5`}>
            {isHighRisk ? (
              <AlertTriangle className={`w-7 h-7 ${riskColor.text}`} />
            ) : (
              <ShieldCheck className={`w-7 h-7 ${riskColor.text}`} />
            )}
          </div>

          <p className="label-mono text-slate-500 mb-1">{isImageOnly ? 'Mode' : 'Prediction'}</p>
          <h3 className="text-white font-semibold text-xl mb-5 leading-tight">{result.prediction ?? 'Analysis Complete'}</h3>

          <div className="w-full space-y-2">
            <div className="flex justify-between items-center">
              <span className="label-mono text-slate-500">{isImageOnly ? 'Clinical Risk' : 'Risk Index'}</span>
              <span className={`font-mono font-semibold text-sm ${riskColor.text}`}>{riskPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/[0.05] overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${riskColor.bar} transition-all duration-1000 ease-out progress-bar-fill`}
                style={{ width: `${barWidth}%`, color: isHighRisk ? '#f87171' : '#34d399' }}
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-3 grid grid-cols-2 gap-4">
          <div className="glass rounded-2xl p-5 col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <span className="label-mono text-slate-500">AI Confidence</span>
            </div>
            <div className="font-display font-light text-5xl text-white leading-none">
              {confidencePct}
              <span className="text-2xl text-slate-500">%</span>
            </div>
            {isImageOnly && (
              <p className="mt-3 text-xs text-slate-500">Clinical model not used in image-only mode.</p>
            )}
          </div>

          <div className="glass rounded-2xl p-5 col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-purple-400" />
              <span className="label-mono text-slate-500">Morphology</span>
            </div>
            <div className={`font-display font-light text-4xl leading-none ${result.abnormal_detected ? 'text-orange-400' : 'text-emerald-400'}`}>
              {morphologyLabel}
            </div>
          </div>

          <div className="glass rounded-2xl p-5 col-span-2">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="label-mono text-slate-500">Clinical Interpretation</p>
              <div className="flex rounded-lg border border-white/[0.08] bg-white/[0.03] p-1">
                {([
                  { id: 'en', label: 'English' },
                  { id: 'ta', label: 'தமிழ்' },
                ] as const).map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setLanguage(option.id)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      language === option.id ? 'bg-white/[0.08] text-white' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2 text-sm leading-relaxed text-slate-300">
              {interpretationLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      </div>

      {result.segmented_image_url && (
        <div className="glass rounded-2xl p-7">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-7">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                <LayoutGrid className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-base leading-none mb-0.5">Radiological Analysis</h3>
                <p className="label-mono text-slate-500">Automated morphology assessment</p>
              </div>
            </div>
            <div className="flex bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] gap-1">
              {(['default', 'heatmap'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    setViewMode(mode)
                    setImageError(false)
                  }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    viewMode === mode ? 'bg-white/[0.08] text-white shadow' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {mode === 'default' ? 'Segmentation' : 'Heatmap'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-indigo-400/80" />
                <span className="label-mono text-slate-500">
                  {viewMode === 'default' ? 'SLIC Segmentation' : 'Intensity Heatmap'}
                </span>
              </div>
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-white/[0.06] bg-slate-950/50 relative group flex items-center justify-center">
                {showFallback ? (
                  <div className="text-center px-6 flex flex-col items-center gap-3">
                    <ImageOff className="w-8 h-8 text-slate-700" />
                    <div>
                      <p className="text-slate-500 text-xs font-medium">Heatmap unavailable</p>
                      <p className="text-slate-600 text-[11px] mt-0.5">Ensure backend API includes heatmap endpoint.</p>
                    </div>
                  </div>
                ) : (
                  <img
                    src={viewMode === 'default' ? result.segmented_image_url : result.heatmap_image_url}
                    alt={viewMode === 'default' ? 'CT Segmentation' : 'Heatmap'}
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                    onError={() => setImageError(true)}
                  />
                )}
              </div>
              <p className="text-[11px] text-slate-600 font-medium">
                {viewMode === 'default'
                  ? 'Boundary detection highlighting tissue structures via SLIC superpixels.'
                  : 'Color-coded density map indicating areas of radiological significance.'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-purple-400/80" />
                <span className="label-mono text-slate-500">Pathology Mask</span>
              </div>
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-white/[0.06] bg-slate-950/50 relative group flex items-center justify-center">
                {result.mask_image_url ? (
                  <img
                    src={result.mask_image_url}
                    alt="Pathology Mask"
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="text-center flex flex-col items-center gap-2">
                    <ImageOff className="w-8 h-8 text-slate-700" />
                    <p className="text-slate-600 text-xs">No mask data</p>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-600 font-medium">
                Binary isolation of detected anomalies via adaptive morphological thresholding.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-start gap-3 px-5 py-4 rounded-xl bg-amber-500/5 border border-amber-500/15">
        <AlertTriangle className="w-4 h-4 text-amber-500/80 flex-shrink-0 mt-0.5" />
        <p className="text-slate-400 text-xs leading-relaxed">
          <strong className="text-slate-300 font-semibold">Research use only.</strong>{' '}
          This AI-generated assessment is intended to assist clinical decision-making and does not constitute a medical diagnosis. All outputs must be reviewed and validated by a qualified nephrology specialist before clinical action is taken.
        </p>
      </div>
    </div>
  )
}

export default ResultsDashboard
