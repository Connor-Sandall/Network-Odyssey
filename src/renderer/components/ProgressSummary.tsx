interface Props {
  overallPct: number
  completedCount: number
  totalCount: number
  remainingCount: number
}

export function ProgressSummary({ overallPct, completedCount, totalCount, remainingCount }: Props) {
  return (
    <aside className="card p-4 h-fit">
      <h4 className="font-semibold">Progress Summary</h4>
      <div className="xp-bar mt-3"><div className="xp-fill" style={{ width: `${overallPct}%` }} /></div>
      <p className="text-xs text-slate-500 mt-2">{overallPct}% complete</p>
      <p className="text-sm mt-2">Completed: {completedCount}</p>
      <p className="text-sm">Remaining: {remainingCount}</p>
      <p className="text-sm text-slate-500">Total: {totalCount}</p>
    </aside>
  )
}
