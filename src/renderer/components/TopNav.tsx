import { useEffect, useState } from "react"
import { Maximize2, Minimize2, X } from "lucide-react"
import type { VendorSyntax } from "../types/network"

interface Props {
  breadcrumb: string
  showBack?: boolean
  onBack?: () => void
  vendor?: VendorSyntax
  onVendorChange?: (vendor: VendorSyntax) => void
}

export function TopNav({ breadcrumb, showBack = false, onBack, vendor = "cisco", onVendorChange }: Props) {
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    if (!window.api?.window?.isMaximized) return
    window.api.window.isMaximized().then(setIsMaximized).catch(() => setIsMaximized(false))
  }, [])

  const handleToggleMaximize = async () => {
    if (!window.api?.window) return
    if (isMaximized) {
      await window.api.window.unmaximize()
      setIsMaximized(false)
    } else {
      await window.api.window.maximize()
      setIsMaximized(true)
    }
  }

  const vendorChipClass = (v: VendorSyntax): string => {
    if (vendor !== v) return "text-slate-300 hover:bg-slate-700/60"
    if (v === "cisco") return "bg-teal-500 text-slate-900 font-semibold"
    if (v === "juniper") return "bg-green-700 text-green-100 font-semibold"
    return "bg-purple-600 text-purple-100 font-semibold"
  }

  return (
    <div className="sticky top-0 z-20 bg-[#0f172a]/85 backdrop-blur border-b border-slate-700/40">
      <div className="page-container py-3 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">{breadcrumb}</p>
          {showBack && onBack && (
            <button className="btn-secondary mt-2" onClick={onBack}>
              Back
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onVendorChange && (
            <div className="flex items-center rounded-lg border border-slate-700/70 bg-slate-900/60 p-1">
              {(["cisco", "juniper", "arista"] as VendorSyntax[]).map((v) => (
                <button
                  key={v}
                  className={`h-8 px-3 rounded-md text-xs transition-colors ${vendorChipClass(v)}`}
                  onClick={() => onVendorChange(v)}
                >
                  {v.toUpperCase()}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center rounded-lg border border-slate-700/70 bg-slate-900/60 p-1">
          <button
            className="h-8 w-8 rounded-md grid place-items-center text-slate-300 hover:text-slate-100 hover:bg-slate-700/60 transition-colors"
            aria-label="Minimize"
            onClick={() => window.api?.window?.minimize?.()}
          >
            <Minimize2 size={14} />
          </button>
          <button
            className="h-8 w-8 rounded-md grid place-items-center text-slate-300 hover:text-slate-100 hover:bg-slate-700/60 transition-colors"
            aria-label={isMaximized ? "Restore" : "Maximize"}
            onClick={handleToggleMaximize}
          >
            <Maximize2 size={14} />
          </button>
          <button
            className="h-8 w-8 rounded-md grid place-items-center text-red-200 hover:text-white hover:bg-red-600/80 transition-colors"
            aria-label="Close"
            onClick={() => window.api?.window?.close?.()}
          >
            <X size={14} />
          </button>
          </div>
        </div>
      </div>
    </div>
  )
}
