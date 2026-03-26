import React, { useState, useRef } from 'react'
import { Upload, X, ScanLine, Microscope } from 'lucide-react'

const ImageUpload = ({
  onUpload,
  actionLabel = 'Run Image Analysis',
}: {
  onUpload: (file: File) => void
  actionLabel?: string
}) => {
  const [dragActive, setDragActive] = useState(false)
  const [file,       setFile]       = useState<File | null>(null)
  const [preview,    setPreview]    = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation()
    setDragActive(e.type === 'dragenter' || e.type === 'dragover')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0])
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0])
  }

  const handleFile = (f: File) => {
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const removeFile = () => { setFile(null); setPreview(null) }

  return (
    <div className="glass rounded-3xl p-8 shadow-2xl">

      {/* Section header */}
      <div className="flex items-center gap-3 mb-7">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
          <ScanLine className="w-4 h-4 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-white font-semibold text-base leading-none mb-1">CT Scan Upload</h3>
          <p className="label-mono text-slate-500">Abdominal axial slice · DICOM / PNG / JPG / TIFF</p>
        </div>
      </div>

      {!file ? (
        <div
          className={`
            relative h-72 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center 
            transition-all duration-300 cursor-pointer
            ${dragActive
              ? 'border-blue-500/60 bg-blue-500/5 shadow-[inset_0_0_40px_rgba(79,142,247,0.05)]'
              : 'border-white/[0.07] hover:border-white/[0.14] hover:bg-white/[0.02]'
            }
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" className="hidden" accept="image/*,.dcm" onChange={handleChange} />
          
          {/* Upload icon */}
          <div className={`mb-5 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${
            dragActive ? 'bg-blue-500/20 border border-blue-500/30' : 'bg-white/[0.04] border border-white/[0.07]'
          }`}>
            <Upload className={`w-6 h-6 transition-colors duration-300 ${dragActive ? 'text-blue-400' : 'text-slate-400'}`} />
          </div>

          <p className="text-slate-300 font-medium text-sm mb-1">
            {dragActive ? 'Release to upload' : 'Drop your CT scan here'}
          </p>
          <p className="text-slate-600 text-xs">or click to browse files</p>

          {/* Corner decorations */}
          <div className="absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-white/[0.08] rounded-tl-md" />
          <div className="absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-white/[0.08] rounded-tr-md" />
          <div className="absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 border-white/[0.08] rounded-bl-md" />
          <div className="absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-white/[0.08] rounded-br-md" />
        </div>
      ) : (
        <div className="animate-fade-in">
          {/* Preview */}
          <div className="relative h-72 rounded-2xl overflow-hidden border border-white/[0.07] group bg-slate-950/50">
            <img src={preview!} alt="CT Preview" className="w-full h-full object-contain" />
            
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div className="text-center">
                <p className="text-white font-medium text-sm">{file.name}</p>
                <p className="text-slate-400 text-xs mt-1">{(file.size / 1024).toFixed(0)} KB</p>
              </div>
            </div>

            {/* Remove button */}
            <button
              onClick={removeFile}
              className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-red-500/80 hover:bg-red-500 text-white flex items-center justify-center transition-all shadow-lg"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Scan line overlay animation */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-400/30 to-transparent animate-[scanline_3s_linear_infinite]" />
            </div>
          </div>

          {/* File info */}
          <div className="mt-4 flex items-center gap-3 px-1">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
              <Microscope className="w-4 h-4 text-blue-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-slate-300 text-sm font-medium truncate">{file.name}</p>
              <p className="label-mono text-slate-600">{(file.size / 1024).toFixed(1)} KB · Ready for analysis</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
          </div>

          {/* CTA */}
          <div className="mt-7 flex justify-end">
            <button
              onClick={() => onUpload(file)}
              className="flex items-center gap-2.5 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm transition-all shadow-lg shadow-indigo-600/25 active:scale-95"
            >
              <ScanLine className="w-4 h-4" />
              {actionLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ImageUpload
