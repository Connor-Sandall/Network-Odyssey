import type { Track } from "../types/network"

interface Props {
  tracks: Track[]
  overallPct: number
  trackProgress: Record<string, number>
  completedCount: number
  totalCount: number
  onResumeLastProject: (() => void) | null
  onOpenFirstIncomplete: (() => void) | null
  onSelectTrack: (trackId: string) => void
  onOpenGettingStarted: () => void
}

export function TrackSelectionMenu({
  tracks,
  overallPct,
  trackProgress,
  completedCount,
  totalCount,
  onResumeLastProject,
  onOpenFirstIncomplete,
  onSelectTrack,
  onOpenGettingStarted
}: Props) {
  const displayTracks = tracks.map((track) => (track.id === "cisco" ? { ...track, moduleCount: 3 } : track))

  return (
    <div className="page-container overflow-y-auto h-screen text-slate-900 dark:text-slate-100">
      <h1 className="text-4xl font-bold">Network Odyssey</h1>
      <p className="text-slate-500 mt-2">Build real networks. Lab by lab.</p>

      <div className="card p-5 mt-6 border-l-4 border-l-teal-500">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Overall Progress</h2>
          <div className="flex items-center gap-2">
            {onResumeLastProject && <button className="btn-secondary" onClick={onResumeLastProject}>Resume Last Project</button>}
            {onOpenFirstIncomplete && <button className="btn-secondary" onClick={onOpenFirstIncomplete}>Continue Path</button>}
            <button className="btn-primary" onClick={onOpenGettingStarted}>Open Getting Started</button>
          </div>
        </div>
        <div className="xp-bar mt-4"><div className="xp-fill" style={{ width: `${overallPct}%` }} /></div>
        <p className="text-xs text-slate-500 mt-2">{completedCount}/{totalCount} projects complete ({overallPct}%)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-6 pb-12">
        {displayTracks.map((track) => (
          <button key={track.id} className="card p-5 text-left h-full flex flex-col min-h-[230px]" onClick={() => onSelectTrack(track.id)}>
            <div className="h-1 rounded-full mb-3" style={{ backgroundColor: track.color }} />
            <h3 className="font-semibold mt-2">{track.title}</h3>
            <p className="text-sm mt-3 text-slate-300 line-clamp-3 min-h-[4.5rem]">{track.cardDescription ?? track.description}</p>
            <div className="mt-2 text-xs text-slate-500">{track.moduleCount ?? 0} modules</div>
            <div className="xp-bar mt-auto"><div className="xp-fill" style={{ width: `${trackProgress[track.id] ?? 0}%` }} /></div>
            <p className="text-xs text-slate-500 mt-1">{trackProgress[track.id] ?? 0}% complete</p>
            {track.comingSoon && <span className="inline-block mt-2 text-xs bg-slate-700 text-slate-100 px-2 py-1 rounded">Coming Soon</span>}
          </button>
        ))}
      </div>
    </div>
  )
}
