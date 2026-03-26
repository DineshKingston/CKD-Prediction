import React, { useState } from 'react'
import { ChevronRight, ChevronLeft, Check, FlaskConical, Microscope, Heart } from 'lucide-react'

const STEPS = [
  { label: 'Vitals', icon: Heart,        desc: 'Basic measurements & urinalysis' },
  { label: 'Blood Panel', icon: FlaskConical, desc: 'Biochemical & haematology markers' },
  { label: 'Comorbidities', icon: Microscope, desc: 'Systemic conditions & lifestyle' },
]

const inputCls = `
  w-full bg-[rgba(11,15,26,0.7)] border border-white/[0.07]
  rounded-xl px-4 py-3.5 text-white text-sm font-medium
  focus:border-blue-500/60 focus:bg-[rgba(11,15,26,0.9)]
  outline-none transition-all duration-200 placeholder:text-slate-600
`

const selectCls = `
  w-full bg-[rgba(11,15,26,0.7)] border border-white/[0.07]
  rounded-xl px-4 py-3.5 text-white text-sm font-medium
  focus:border-blue-500/60 outline-none transition-all duration-200
  appearance-none cursor-pointer
`

const FormField = ({
  label,
  unit,
  children,
}: {
  label: string
  unit?: string
  children: React.ReactNode
}) => (
  <div className="space-y-2 group">
    <div className="flex items-center justify-between px-0.5">
      <label className="label-mono text-slate-500 group-focus-within:text-blue-400 transition-colors">{label}</label>
      {unit && <span className="label-mono text-slate-600">{unit}</span>}
    </div>
    {children}
  </div>
)

const PatientForm = ({ onSubmit }: { onSubmit: (data: any) => void }) => {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    age: 45,
    blood_pressure: 80,
    specific_gravity: 1.020,
    albumin: 0,
    sugar: 0,
    red_blood_cells: 'normal',
    pus_cell: 'normal',
    pus_cell_clumps: 'notpresent',
    bacteria: 'notpresent',
    blood_glucose_random: 120,
    blood_urea: 36,
    serum_creatinine: 1.2,
    sodium: 138,
    potassium: 4.4,
    hemoglobin: 15.4,
    packed_cell_volume: 44,
    white_blood_cell_count: 7800,
    red_blood_cell_count: 5.2,
    hypertension: 'no',
    diabetes_mellitus: 'no',
    coronary_artery_disease: 'no',
    appetite: 'good',
    pedal_edema: 'no',
    anemia: 'no',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) : value }))
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Step tabs */}
      <div className="flex gap-2 mb-8">
        {STEPS.map((s, i) => {
          const idx    = i + 1
          const done   = step > idx
          const active = step === idx
          const Icon   = s.icon
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => idx < step && setStep(idx)}
              disabled={idx > step}
              className={`flex-1 flex items-center gap-3 px-4 py-3.5 rounded-2xl border text-left transition-all duration-300 ${
                active  ? 'bg-blue-500/10 border-blue-500/30 cursor-default' :
                done    ? 'bg-white/[0.03] border-white/[0.07] cursor-pointer hover:bg-white/[0.05]' :
                          'bg-transparent border-white/[0.04] cursor-not-allowed opacity-40'
              }`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold transition-all ${
                done   ? 'bg-emerald-500/20 text-emerald-400' :
                active ? 'bg-blue-500 text-white' :
                         'bg-white/5 text-slate-500'
              }`}>
                {done ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <div className="hidden sm:block min-w-0">
                <div className={`text-xs font-semibold leading-none mb-0.5 ${active ? 'text-blue-300' : done ? 'text-slate-300' : 'text-slate-500'}`}>
                  {s.label}
                </div>
                <div className="label-mono text-slate-600 leading-none">{s.desc}</div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Card */}
      <div className="glass rounded-3xl p-8 shadow-2xl">
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData) }}>
          <div className="min-h-[380px]">

            {/* ── Step 1: Vitals ──────────────────── */}
            {step === 1 && (
              <div className="animate-fade-up">
                <div className="mb-8">
                  <h3 className="font-display font-light text-2xl text-white mb-1">Vitals & Urinalysis</h3>
                  <p className="text-slate-500 text-sm">Basic physiological measurements and urine dipstick findings.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <FormField label="Age" unit="yrs">
                    <input type="number" name="age" value={formData.age} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Blood Pressure" unit="mmHg">
                    <input type="number" name="blood_pressure" value={formData.blood_pressure} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Specific Gravity">
                    <input type="number" step="0.001" name="specific_gravity" value={formData.specific_gravity} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Albumin" unit="0–5">
                    <input type="number" name="albumin" value={formData.albumin} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Sugar" unit="0–5">
                    <input type="number" name="sugar" value={formData.sugar} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Red Blood Cells">
                    <select name="red_blood_cells" value={formData.red_blood_cells} onChange={handleChange} className={selectCls}>
                      <option value="normal">Normal</option>
                      <option value="abnormal">Abnormal</option>
                    </select>
                  </FormField>
                  <FormField label="Pus Cell">
                    <select name="pus_cell" value={formData.pus_cell} onChange={handleChange} className={selectCls}>
                      <option value="normal">Normal</option>
                      <option value="abnormal">Abnormal</option>
                    </select>
                  </FormField>
                  <FormField label="Bacteria">
                    <select name="bacteria" value={formData.bacteria} onChange={handleChange} className={selectCls}>
                      <option value="notpresent">Not Present</option>
                      <option value="present">Present</option>
                    </select>
                  </FormField>
                </div>
              </div>
            )}

            {/* ── Step 2: Blood Panel ─────────────── */}
            {step === 2 && (
              <div className="animate-fade-up">
                <div className="mb-8">
                  <h3 className="font-display font-light text-2xl text-white mb-1">Biochemical Panel</h3>
                  <p className="text-slate-500 text-sm">Laboratory blood markers and haematological indices.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <FormField label="Serum Creatinine" unit="mg/dL">
                    <input type="number" step="0.1" name="serum_creatinine" value={formData.serum_creatinine} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Blood Urea" unit="mg/dL">
                    <input type="number" name="blood_urea" value={formData.blood_urea} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Blood Glucose (RBS)" unit="mg/dL">
                    <input type="number" name="blood_glucose_random" value={formData.blood_glucose_random} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Hemoglobin" unit="g/dL">
                    <input type="number" step="0.1" name="hemoglobin" value={formData.hemoglobin} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Sodium" unit="mEq/L">
                    <input type="number" name="sodium" value={formData.sodium} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Potassium" unit="mEq/L">
                    <input type="number" step="0.1" name="potassium" value={formData.potassium} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="Packed Cell Volume" unit="%">
                    <input type="number" name="packed_cell_volume" value={formData.packed_cell_volume} onChange={handleChange} className={inputCls} />
                  </FormField>
                  <FormField label="WBC Count" unit="cells/µL">
                    <input type="number" name="white_blood_cell_count" value={formData.white_blood_cell_count} onChange={handleChange} className={inputCls} />
                  </FormField>
                </div>
              </div>
            )}

            {/* ── Step 3: Comorbidities ────────────── */}
            {step === 3 && (
              <div className="animate-fade-up">
                <div className="mb-8">
                  <h3 className="font-display font-light text-2xl text-white mb-1">Comorbidities & Symptoms</h3>
                  <p className="text-slate-500 text-sm">Systemic conditions, clinical symptoms, and lifestyle indicators.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[
                    { name: 'hypertension',        label: 'Hypertension' },
                    { name: 'diabetes_mellitus',    label: 'Diabetes Mellitus' },
                    { name: 'coronary_artery_disease', label: 'Coronary Artery Disease' },
                    { name: 'anemia',               label: 'Anemia' },
                    { name: 'pedal_edema',          label: 'Pedal Edema' },
                  ].map(({ name, label }) => (
                    <FormField key={name} label={label}>
                      <select name={name} value={(formData as any)[name]} onChange={handleChange} className={selectCls}>
                        <option value="no">Negative</option>
                        <option value="yes">Positive</option>
                      </select>
                    </FormField>
                  ))}
                  <FormField label="Appetite">
                    <select name="appetite" value={formData.appetite} onChange={handleChange} className={selectCls}>
                      <option value="good">Good / Normal</option>
                      <option value="poor">Poor / Suppressed</option>
                    </select>
                  </FormField>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center mt-10 pt-7 border-t border-white/[0.05]">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] text-slate-300 text-sm font-medium transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
            ) : <div />}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(s => s + 1)}
                className="flex items-center gap-2 px-7 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-600/25 active:scale-95"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-emerald-500/25 active:scale-95"
              >
                Proceed to CT Upload
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default PatientForm
