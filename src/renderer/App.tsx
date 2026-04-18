import { useEffect, useMemo, useRef, useState } from "react"
import { ConceptHome } from "./components/ConceptHome"
import { ProjectView } from "./components/ProjectView"
import { TopNav } from "./components/TopNav"
import { applyVendorSyntaxToProject, getAllProjectIds, getModuleProjectIds, loadConceptModules, loadProjectsForModule } from "./lib/networkData"
import type { Module, Project, VendorSyntax } from "./types/network"

type Page = "menu" | "module" | "project"
type Route = { page: Page; moduleId?: string; projectId?: string }
const COMPLETED_STORAGE_KEY = "network-odyssey-completed"
const VENDOR_STORAGE_KEY = "network-odyssey-vendor-syntax"

function App() {
  const [route, setRoute] = useState<Route>({ page: "menu" })
  const historyRef = useRef<Route[]>([])
  const [vendor, setVendor] = useState<VendorSyntax>("cisco")
  const [modules, setModules] = useState<Module[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const vendorAccentCss = useMemo(() => {
    if (vendor === "juniper") return "22 101 52"
    if (vendor === "arista") return "147 51 234"
    return "20 184 166"
  }, [vendor])

  useEffect(() => {
    loadConceptModules().then(setModules)
    const saved = localStorage.getItem(COMPLETED_STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as string[]
        setCompleted(new Set(parsed))
      } catch {
        setCompleted(new Set())
      }
    }
    const savedVendor = localStorage.getItem(VENDOR_STORAGE_KEY) as VendorSyntax | null
    if (savedVendor === "cisco" || savedVendor === "juniper" || savedVendor === "arista") setVendor(savedVendor)
  }, [])

  useEffect(() => {
    localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(Array.from(completed)))
  }, [completed])
  useEffect(() => {
    localStorage.setItem(VENDOR_STORAGE_KEY, vendor)
  }, [vendor])

  const moduleProjectIds = useMemo(() => {
    return {
      "getting-started": getModuleProjectIds("getting-started"),
      "networking-foundations": getModuleProjectIds("networking-foundations"),
      "lan-fundamentals": getModuleProjectIds("lan-fundamentals"),
      "router-basics": getModuleProjectIds("router-basics"),
      "wireless-fundamentals": getModuleProjectIds("wireless-fundamentals"),
      "virtual-switching": getModuleProjectIds("virtual-switching")
    }
  }, [])

  const pctForIds = (ids: string[]) => {
    if (ids.length === 0) return 0
    const done = ids.filter((id) => completed.has(id)).length
    return Math.round((done / ids.length) * 100)
  }

  const moduleProgress = useMemo(
    () => ({
      "getting-started": pctForIds(moduleProjectIds["getting-started"]),
      "networking-foundations": pctForIds(moduleProjectIds["networking-foundations"]),
      "lan-fundamentals": pctForIds(moduleProjectIds["lan-fundamentals"]),
      "router-basics": pctForIds(moduleProjectIds["router-basics"]),
      "wireless-fundamentals": pctForIds(moduleProjectIds["wireless-fundamentals"]),
      "virtual-switching": pctForIds(moduleProjectIds["virtual-switching"])
    }),
    [completed, moduleProjectIds]
  )

  const overallPct = useMemo(() => {
    return pctForIds(getAllProjectIds())
  }, [completed])
  const totalProjects = getAllProjectIds().length
  const completedCount = completed.size

  const moduleStats = useMemo(() => {
    const build = (ids: string[]) => {
      const total = ids.length
      const done = ids.filter((id) => completed.has(id)).length
      const status = done === 0 ? "not-started" : done === total ? "complete" : "in-progress"
      return { completed: done, total, status: status as "not-started" | "in-progress" | "complete" }
    }
    return {
      "getting-started": build(moduleProjectIds["getting-started"]),
      "networking-foundations": build(moduleProjectIds["networking-foundations"]),
      "lan-fundamentals": build(moduleProjectIds["lan-fundamentals"]),
      "router-basics": build(moduleProjectIds["router-basics"]),
      "wireless-fundamentals": build(moduleProjectIds["wireless-fundamentals"]),
      "virtual-switching": build(moduleProjectIds["virtual-switching"])
    }
  }, [completed, moduleProjectIds])

  const navigate = (next: Route) => {
    historyRef.current = [...historyRef.current, route]
    setRoute(next)
  }

  const goBack = () => {
    if (historyRef.current.length === 0) return
    const prev = historyRef.current[historyRef.current.length - 1]
    historyRef.current = historyRef.current.slice(0, -1)
    setRoute(prev)
  }

  const openModule = async (module: Module) => {
    const items = await loadProjectsForModule(module.id)
    setProjects(items)
    navigate({ page: "module", moduleId: module.id })
  }

  const openNextProject = () => {
    if (!selectedProject) return
    const idx = projects.findIndex((p) => p.id === selectedProject.id)
    if (idx < 0 || idx >= projects.length - 1) return
    const next = projects[idx + 1]
    setSelectedProject(next)
    navigate({ page: "project", moduleId: route.moduleId, projectId: next.id })
  }

  const toggleComplete = (id: string) => {
    const next = new Set(completed)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setCompleted(next)
  }

  const currentModuleTitle = modules.find((m) => m.id === route.moduleId)?.title ?? "Learning Module"
  const breadcrumbs = (() => {
    if (route.page === "menu") return "Home"
    if (route.page === "module") return `Home / ${currentModuleTitle}`
    if (route.page === "project" && selectedProject) return `Home / ${currentModuleTitle} / ${selectedProject.title}`
    return "Home"
  })()

  if (route.page === "project" && selectedProject) {
    const currentIdx = projects.findIndex((p) => p.id === selectedProject.id)
    const hasNext = currentIdx >= 0 && currentIdx < projects.length - 1
    const vendorProject = applyVendorSyntaxToProject(selectedProject, vendor)
    return (
      <div className="h-screen overflow-y-auto" style={{ ["--vendor-accent" as any]: vendorAccentCss }}>
        <TopNav breadcrumb={breadcrumbs} showBack onBack={goBack} vendor={vendor} onVendorChange={setVendor} />
        <ProjectView
          project={vendorProject}
          completed={completed.has(selectedProject.id)}
          onToggleComplete={toggleComplete}
          projectIndex={Math.max(currentIdx, 0)}
          totalProjects={projects.length}
          onOpenNextProject={hasNext ? openNextProject : null}
        />
      </div>
    )
  }

  if (route.page === "module") {
    return (
      <div className="h-screen overflow-y-auto" style={{ ["--vendor-accent" as any]: vendorAccentCss }}>
        <TopNav breadcrumb={breadcrumbs} showBack onBack={goBack} vendor={vendor} onVendorChange={setVendor} />
        <div className="page-container">
          <h2 className="text-2xl font-bold mt-4">Projects</h2>
          <p className="text-sm text-slate-400 mt-1">Follow these in order from top to bottom.</p>
          <div className="mt-4 pb-12 space-y-3">
            {projects.map((p, idx) => (
              <button
                key={p.id}
                className={`card p-4 text-left border w-full block ${completed.has(p.id) ? "border-emerald-500/70 bg-emerald-900/10" : "border-transparent"}`}
                onClick={() => {
                setSelectedProject(p)
                navigate({ page: "project", moduleId: route.moduleId, projectId: p.id })
              }}>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-700 text-xs text-slate-200">
                    {idx + 1}
                  </span>
                  <h3 className="font-semibold">{p.title}</h3>
                  {completed.has(p.id) && <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-700 text-emerald-100">Done</span>}
                </div>
                <p className="text-sm text-slate-500">{p.difficulty}</p>
                <p className="text-sm mt-2">{p.objective}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen overflow-y-auto" style={{ ["--vendor-accent" as any]: vendorAccentCss }}>
      <TopNav breadcrumb={breadcrumbs} vendor={vendor} onVendorChange={setVendor} />
      <ConceptHome
        modules={modules}
        overallPct={overallPct}
        moduleProgress={moduleProgress}
        moduleStats={moduleStats}
        completedCount={completedCount}
        totalCount={totalProjects}
        onOpenModule={openModule}
      />
    </div>
  )
}

export default App
