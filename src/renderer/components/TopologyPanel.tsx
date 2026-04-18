import type { Project } from "../types/network"

export function TopologyPanel({ project }: { project: Project }) {
  return (
    <aside className="card p-4">
      <h4 className="font-semibold">Topology</h4>
      <p className="text-xs mt-2 text-slate-500">Starting State</p>
      <p className="text-sm">{project.topology.startingState}</p>
      <p className="text-xs mt-2 text-slate-500">Ending State</p>
      <p className="text-sm">{project.topology.endingState}</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {project.topology.devices.map((d) => <span key={d} className="text-xs px-2 py-1 rounded bg-slate-200">{d}</span>)}
      </div>
    </aside>
  )
}
