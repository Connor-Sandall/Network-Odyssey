import type { Project } from "../types/network"

interface Props {
  projects: Project[]
  completed: Set<string>
  onOpenProject: (project: Project) => void
}

export function GettingStartedView({ projects, completed, onOpenProject }: Props) {
  return (
    <div className="page-container overflow-y-auto h-screen">
      <h2 className="text-3xl font-bold mt-4">Getting Started</h2>
      <p className="text-slate-500">Software {"->"} Images {"->"} First Topology {"->"} Baseline</p>
      <div className="mt-6 space-y-3 pb-12">
        {projects.map((p) => (
          <div key={p.id} className="card p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{p.title}</h3>
                <p className="text-sm text-slate-500">{p.emulationSoftware}</p>
              </div>
              {completed.has(p.id) && <span className="text-xs px-2 py-1 rounded bg-emerald-700 text-emerald-100">Done</span>}
            </div>
            <p className="text-sm mt-2">{p.objective}</p>
            <button className="btn-primary mt-3" onClick={() => onOpenProject(p)}>Open Project</button>
          </div>
        ))}
      </div>
    </div>
  )
}
