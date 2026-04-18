import { useEffect } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { toMarkdown } from "../lib/networkData"
import type { Project } from "../types/network"

interface Props {
  project: Project
  completed: boolean
  onToggleComplete: (id: string) => void
  projectIndex: number
  totalProjects: number
  onOpenNextProject: (() => void) | null
}

export function ProjectView({ project, completed, onToggleComplete, projectIndex, totalProjects, onOpenNextProject }: Props) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault()
        onToggleComplete(project.id)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [project.id, onToggleComplete])

  return (
    <div className="page-container h-screen overflow-y-auto pb-12">
      <h2 className="text-3xl font-bold mt-4">{project.title}</h2>
      <p className="text-xs text-slate-400 mt-1">Project {projectIndex + 1} of {totalProjects} in this module</p>
      <div className="mt-6">
        <section className="space-y-4">
          <div className="card p-4"><h3 className="font-semibold">Scenario</h3><ReactMarkdown remarkPlugins={[remarkGfm]}>{toMarkdown(project.scenario)}</ReactMarkdown></div>
          <div className="card p-4"><h3 className="font-semibold">Objective</h3><ReactMarkdown remarkPlugins={[remarkGfm]}>{toMarkdown(project.objective)}</ReactMarkdown></div>
          <div className="card p-4">
            <h3 className="font-semibold">Tasks</h3>
            <ol className="list-decimal pl-6 mt-2 space-y-3">
              {project.tasks.map((t) => (
                <li key={t.id}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{toMarkdown(t.instruction)}</ReactMarkdown>
                  <p className="text-xs text-slate-500">Hint: {t.hint}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="pt-2">
            <div className="flex flex-wrap gap-2 items-center">
              <button
                type="button"
                className={completed ? "btn-secondary" : "btn-primary"}
                onClick={() => onToggleComplete(project.id)}
              >
                {completed ? "Marked Complete (Click to Undo)" : "Mark Project Complete"}
              </button>
              {onOpenNextProject && (
                <button type="button" className="btn-secondary" onClick={onOpenNextProject}>
                  Next Project
                </button>
              )}
              <span className="text-xs text-slate-400">Tip: Ctrl/Cmd + Enter toggles completion</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
