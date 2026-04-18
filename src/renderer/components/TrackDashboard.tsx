import type { Module } from "../types/network"

interface Props {
  modules: Module[]
  moduleProgress: Record<string, number>
  moduleStats: Record<string, { completed: number; total: number; status: "not-started" | "in-progress" | "complete" }>
  onOpenModule: (module: Module) => void
}

export function TrackDashboard({ modules, moduleProgress, moduleStats, onOpenModule }: Props) {
  return (
    <div className="page-container overflow-y-auto h-screen pb-12">
      <h2 className="text-3xl font-bold mt-4">Cisco Path Dashboard</h2>
      <div className="space-y-3 mt-6">
        {modules.map((m) => (
          <button
            key={m.id}
            className={`card p-4 text-left w-full border ${moduleStats[m.id]?.status === "complete" ? "border-emerald-500/70 bg-emerald-900/10" : "border-transparent"}`}
            onClick={() => onOpenModule(m)}
            disabled={m.comingSoon}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{m.title}</h3>
                {moduleStats[m.id]?.status === "complete" && <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-700 text-emerald-100">Done</span>}
              </div>
              <span className="text-xs">{moduleProgress[m.id] ?? 0}%</span>
            </div>
            <p className="text-sm text-slate-300 mt-2 line-clamp-3">{m.cardDescription ?? m.description}</p>
            <p className={`text-xs mt-2 ${
              moduleStats[m.id]?.status === "complete" ? "text-emerald-300" : "text-slate-400"
            }`}>
              {moduleStats[m.id]?.completed ?? 0}/{moduleStats[m.id]?.total ?? 0} complete • {(moduleStats[m.id]?.status ?? "not-started").replace("-", " ")}
            </p>
            <div className="xp-bar mt-2"><div className="xp-fill" style={{ width: `${moduleProgress[m.id] ?? 0}%` }} /></div>
          </button>
        ))}
      </div>
    </div>
  )
}
