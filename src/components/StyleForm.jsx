import { useMemo, useState } from 'react'

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

export default function StyleForm({ onAdd }) {
  const [styleName, setStyleName] = useState('')
  const [styleNumber, setStyleNumber] = useState('')
  const [brandName, setBrandName] = useState('')
  const [imageDataUrl, setImageDataUrl] = useState('')
  const [imageFileName, setImageFileName] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  const canSubmit = useMemo(() => {
    return (
      styleName.trim() &&
      styleNumber.trim() &&
      brandName.trim() &&
      imageDataUrl.trim() &&
      imageFile
    )
  }, [styleName, styleNumber, brandName, imageDataUrl, imageFile])

  const validate = () => {
    const next = {}
    if (!styleName.trim()) next.styleName = 'Style Name is required.'
    if (!styleNumber.trim()) next.styleNumber = 'Style Number is required.'
    if (!brandName.trim()) next.brandName = 'Brand Name is required.'
    if (!imageDataUrl.trim() || !imageFile) next.image = 'Image is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handlePickImage = async (file) => {
    if (!file) return
    if (!file.type?.startsWith('image/')) {
      setErrors((e) => ({ ...e, image: 'Please select an image file.' }))
      return
    }

    try {
      const dataUrl = await readFileAsDataUrl(file)
      setImageDataUrl(dataUrl)
      setImageFileName(file.name || '')
      setImageFile(file)
      setErrors((e) => ({ ...e, image: undefined }))
    } catch {
      setErrors((e) => ({ ...e, image: 'Could not read this image.' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setIsSaving(true)
    try {
      await onAdd?.({
        styleName: styleName.trim(),
        styleNumber: styleNumber.trim(),
        brandName: brandName.trim(),
        imageFile,
        imagePreview: imageDataUrl,
      })

      setStyleName('')
      setStyleNumber('')
      setBrandName('')
      setImageDataUrl('')
      setImageFileName('')
      setImageFile(null)
      setErrors({})
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <h2 className="text-base font-semibold text-slate-900">Add a style</h2>
      <p className="mt-1 text-sm text-slate-600">
        Fill in all fields, upload an image, then save.
      </p>

      <div className="mt-4 space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Style Name
          </label>
          <input
            value={styleName}
            onChange={(e) => setStyleName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            placeholder="e.g. Summer Sneaker"
          />
          {errors.styleName ? (
            <p className="mt-1 text-xs text-red-600">{errors.styleName}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Style Number
          </label>
          <input
            value={styleNumber}
            onChange={(e) => setStyleNumber(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            placeholder="e.g. ST-1029"
          />
          {errors.styleNumber ? (
            <p className="mt-1 text-xs text-red-600">{errors.styleNumber}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Brand Name
          </label>
          <input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            placeholder="e.g. Cheser"
          />
          {errors.brandName ? (
            <p className="mt-1 text-xs text-red-600">{errors.brandName}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Image Upload
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handlePickImage(e.target.files?.[0])}
            className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-slate-800"
          />
          {errors.image ? (
            <p className="mt-1 text-xs text-red-600">{errors.image}</p>
          ) : imageFileName ? (
            <p className="mt-1 text-xs text-slate-500">Selected: {imageFileName}</p>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              Image will be uploaded to Firebase Storage.
            </p>
          )}

          {imageDataUrl ? (
            <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
                <p className="text-xs font-medium text-slate-700">Preview</p>
                <button
                  type="button"
                  onClick={() => {
                    setImageDataUrl('')
                    setImageFileName('')
                    setImageFile(null)
                  }}
                  className="text-xs font-medium text-slate-700 hover:text-slate-900"
                >
                  Remove
                </button>
              </div>
              <img
                src={imageDataUrl}
                alt="Preview"
                className="h-44 w-full object-contain p-2"
              />
            </div>
          ) : null}
        </div>
      </div>

      <button
        type="submit"
        disabled={!canSubmit || isSaving}
        className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isSaving ? 'Saving...' : 'Add Style'}
      </button>
    </form>
  )
}

