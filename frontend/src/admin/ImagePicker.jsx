import { useId, useRef, useState } from 'react'
import { INPUT } from './adminData.js'
import { prepareImage, sizedImage } from '../utils/image.js'

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  )
}

// Imagen del producto: se sube desde el dispositivo (o se arrastra) y, como alternativa, se pega un enlace.
// onUpload(blob) sube la imagen y devuelve su URL; onBusyChange avisa mientras se sube.
export default function ImagePicker({ value, onChange, onUpload, onBusyChange }) {
  const inputRef = useRef(null)
  const urlId = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [previewOk, setPreviewOk] = useState(true)

  const setBusyState = (v) => {
    setBusy(v)
    onBusyChange?.(v)
  }

  const handleFile = async (file) => {
    if (!file) return
    setError('')
    setBusyState(true)
    try {
      const blob = await prepareImage(file)
      const url = await onUpload(blob)
      setPreviewOk(true)
      onChange(url)
    } catch (err) {
      setError(err.message || 'No se pudo subir la imagen.')
    } finally {
      setBusyState(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (!busy) handleFile(e.dataTransfer.files?.[0])
  }

  const isUploaded = value?.startsWith('/uploads/')

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">Imagen</p>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex gap-4 rounded-2xl border-2 border-dashed p-3 transition ${
          dragging ? 'border-[#8FE2FD] bg-[#E8F8FD]' : 'border-[#E6DAD3]'
        }`}
      >
        {/* Vista previa con la misma proporción que en la tienda (4:5) */}
        <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-[#FFD9C9] to-[#DDF5FD] sm:w-28">
          {value && previewOk ? (
            <img src={sizedImage(value, 300)} alt="Vista previa" onError={() => setPreviewOk(false)} className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center px-2 text-center text-xs text-[#6D6877]">
              {value ? 'No se puede mostrar' : 'Sin imagen'}
            </span>
          )}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-white/70 text-xs font-semibold">Subiendo…</span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="flex w-fit items-center gap-2 rounded-xl bg-[#8FE2FD] px-4 py-2.5 text-sm font-bold text-[#2E2A3B] transition hover:bg-[#74d6f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E2A3B] disabled:cursor-wait disabled:opacity-60"
          >
            <UploadIcon />
            {value ? 'Cambiar foto' : 'Subir desde el dispositivo'}
          </button>
          <p className="text-xs text-[#6D6877]">
            O arrástrala aquí. JPG, PNG o WebP; se optimiza al subirla. Mejor vertical y con el producto centrado.
          </p>
          {value && !busy && (
            <button type="button" onClick={() => onChange('')} className="w-fit text-xs font-semibold text-[#8A3B22] underline-offset-4 hover:underline">
              Quitar imagen
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs text-[#8A3B22]">
          {error}
        </p>
      )}

      <details className="mt-2" open={Boolean(value) && !isUploaded}>
        <summary className="cursor-pointer text-xs font-semibold text-[#6D6877]">O usa un enlace</summary>
        <label htmlFor={urlId} className="sr-only">
          Enlace de la imagen
        </label>
        <input
          id={urlId}
          type="url"
          value={isUploaded ? '' : value}
          onChange={(e) => {
            setPreviewOk(true)
            onChange(e.target.value)
          }}
          placeholder={isUploaded ? 'Usando la foto subida' : 'https://…'}
          className={`${INPUT} mt-2`}
        />
      </details>
    </div>
  )
}
