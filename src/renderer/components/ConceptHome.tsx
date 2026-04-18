import type { Module } from "../types/network"

interface Props {
  modules: Module[]
  overallPct: number
  completedCount: number
  totalCount: number
  moduleProgress: Record<string, number>
  moduleStats: Record<string, { completed: number; total: number; status: "not-started" | "in-progress" | "complete" }>
  onOpenModule: (module: Module) => void
}

export function ConceptHome({ modules, overallPct, completedCount, totalCount, moduleProgress, moduleStats, onOpenModule }: Props) {
  return (
    <div className="page-container h-screen overflow-y-auto text-slate-100">
      <h1 className="text-4xl font-bold">Network Odyssey</h1>
      <p className="text-slate-400 mt-2">Concept-first learning with seamless vendor syntax switching.</p>

      <div className="card p-5 mt-6 border-l-4 border-l-teal-500">
        <h2 className="text-xl font-semibold">Overall Progress</h2>
        <div className="xp-bar mt-4"><div className="xp-fill" style={{ width: `${overallPct}%` }} /></div>
        <p className="text-xs text-slate-400 mt-2">{completedCount}/{totalCount} projects complete ({overallPct}%)</p>
      </div>

      <h2 className="text-2xl font-bold mt-8">Learning Modules</h2>
      <p className="text-sm text-slate-400 mt-1">Focus on concepts first. Toggle syntax anytime without leaving this page.</p>
      <div className="space-y-3 mt-4 pb-12">
        {modules.map((m) => (
          <button
            key={m.id}
            className={`card p-4 text-left w-full border ${
              moduleStats[m.id]?.status === "complete"
                ? "border-2 border-emerald-500 bg-emerald-900/10 shadow-[0_0_0_1px_rgba(16,185,129,0.25)]"
                : "border-transparent"
            }`}
            onClick={() => onOpenModule(m)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{m.title}</h3>
                {moduleStats[m.id]?.status === "complete" && <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-700 text-emerald-100">Done</span>}
              </div>
              <span className="text-xs">{moduleProgress[m.id] ?? 0}%</span>
            </div>
            <p className="text-sm text-slate-300 mt-2 line-clamp-3">{m.cardDescription ?? m.description}</p>
            <p className={`text-xs mt-2 ${moduleStats[m.id]?.status === "complete" ? "text-emerald-300" : "text-slate-400"}`}>
              {moduleStats[m.id]?.completed ?? 0}/{moduleStats[m.id]?.total ?? 0} complete • {(moduleStats[m.id]?.status ?? "not-started").replace("-", " ")}
            </p>
            <div className="xp-bar mt-2"><div className="xp-fill" style={{ width: `${moduleProgress[m.id] ?? 0}%` }} /></div>
          </button>
        ))}
      </div>
    </div>
  )
}
