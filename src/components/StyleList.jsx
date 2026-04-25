import StyleCard from './StyleCard.jsx'

export default function StyleList({ styles, onDelete }) {
  if (!styles?.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">No styles found</h2>
        <p className="mt-1 text-sm text-slate-600">
          Add a style using the form, or adjust your search/filters.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {styles.map((s) => (
        <StyleCard key={s.id} style={s} onDelete={onDelete} />
      ))}
    </div>
  )
}

