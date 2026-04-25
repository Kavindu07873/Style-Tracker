export default function StyleCard({ style, onDelete }) {
  const handleDelete = () => {
    const ok = window.confirm(
      `Delete this style?\n\n${style.styleName} (${style.styleNumber}) - ${style.brandName}`
    )
    if (!ok) return
    onDelete?.(style)
  }

  return (
    <div className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="aspect-[4/3] w-full bg-slate-50">
        {style.imageUrl ? (
          <img
            src={style.imageUrl}
            alt={style.styleName}
            className="h-full w-full object-contain p-2"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No image
          </div>
        )}
      </div>

      <div className="space-y-1 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {style.styleName}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              <span className="font-medium text-slate-700">Style #</span>{' '}
              {style.styleNumber}
            </p>
            <p className="text-xs text-slate-600">
              <span className="font-medium text-slate-700">Brand</span>{' '}
              {style.brandName}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex shrink-0 items-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
            aria-label={`Delete ${style.styleName}`}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

