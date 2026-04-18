import type { Module, Project, VendorSyntax } from "../types/network"

const moduleProjectRoots: Record<string, string[]> = {
  "networking-foundations": [
    "tracks/cisco/networking-foundations/network-models/osi-model/project.json",
    "tracks/cisco/networking-foundations/network-models/tcpip-model/project.json",
    "tracks/cisco/networking-foundations/addressing/binary-and-hex/project.json",
    "tracks/cisco/networking-foundations/addressing/ip-addressing/project.json",
    "tracks/cisco/networking-foundations/addressing/subnetting/project.json",
    "tracks/cisco/networking-foundations/network-devices/hubs-switches-routers/project.json",
    "tracks/cisco/networking-foundations/network-devices/build-Pantheon-day1/project.json",
    "tracks/cisco/networking-foundations/cabling-and-media/cable-types/project.json"
  ],
  "lan-fundamentals": [
    "tracks/cisco/lan-fundamentals/ethernet-basics/ethernet-frames/project.json",
    "tracks/cisco/lan-fundamentals/ethernet-basics/switch-operations/project.json",
    "tracks/cisco/lan-fundamentals/vlans/vlan-concepts/project.json",
    "tracks/cisco/lan-fundamentals/vlans/vlan-configuration/project.json",
    "tracks/cisco/lan-fundamentals/vlans/trunk-ports/project.json",
    "tracks/cisco/lan-fundamentals/spanning-tree/stp-concepts/project.json",
    "tracks/cisco/lan-fundamentals/spanning-tree/stp-configuration/project.json",
    "tracks/cisco/lan-fundamentals/etherchannel/etherchannel-configuration/project.json"
  ],
  "router-basics": [
    "tracks/cisco/router-basics/router-fundamentals/router-configuration/project.json",
    "tracks/cisco/router-basics/router-fundamentals/router-on-a-stick/project.json",
    "tracks/cisco/router-basics/static-routing/static-routes/project.json",
    "tracks/cisco/router-basics/static-routing/default-routes/project.json",
    "tracks/cisco/router-basics/static-routing/floating-static/project.json",
    "tracks/cisco/router-basics/routing-fundamentals/routing-table/project.json",
    "tracks/cisco/router-basics/routing-fundamentals/Pantheon-routing-capstone/project.json"
  ],
  "getting-started": [
    "getting-started/emulation-software/gns3-setup/project.json",
    "getting-started/emulation-software/packet-tracer-setup/project.json",
    "getting-started/emulation-software/ios-images/project.json",
    "getting-started/lab-environment/first-topology/project.json",
    "getting-started/lab-environment/baseline-topology/project.json"
  ]
}

const moduleRootsInOrder = ["getting-started", "networking-foundations", "lan-fundamentals", "router-basics", "wireless-fundamentals", "virtual-switching"]

const pathToProjectId = (path: string): string =>
  path.replace(/^tracks\//, "").replace("/project.json", "")

export async function loadConceptModules(): Promise<Module[]> {
  const res = await fetch("/content/tracks/cisco/index.json")
  const data = await res.json()
  const ciscoModules = Array.isArray(data?.modules) ? data.modules.filter((m: Module) => !m.comingSoon) : []
  const sharedModules: Module[] = [
    {
      id: "wireless-fundamentals",
      orderIndex: 90,
      title: "Wireless Fundamentals",
      description: "Core wireless networking concepts shared across all vendors.",
      cardDescription: "Learn RF basics, WLAN design principles, and enterprise wireless troubleshooting that apply no matter which CLI syntax you choose.",
      projectCount: 0,
      totalXP: 0
    },
    {
      id: "virtual-switching",
      orderIndex: 91,
      title: "Virtual Switching",
      description: "Virtual switch and overlay networking concepts shared across vendors.",
      cardDescription: "Learn vSwitch and overlay concepts once, then apply them in Cisco, Juniper, or Arista environments with vendor-specific command styles.",
      projectCount: 0,
      totalXP: 0
    }
  ]
  return [...ciscoModules, ...sharedModules]
}

export async function loadProjectsForModule(moduleId: string): Promise<Project[]> {
  const paths = moduleProjectRoots[moduleId] ?? []
  const out: Project[] = []
  for (const p of paths) {
    const res = await fetch(`/content/${p}`)
    out.push(await res.json())
  }
  return out
}

export const toMarkdown = (value: string): string => value.replaceAll("[[c]]", "`").replaceAll("[[/c]]", "`")

export function getModuleProjectIds(moduleId: string): string[] {
  return (moduleProjectRoots[moduleId] ?? []).map(pathToProjectId)
}

export function getAllProjectIds(): string[] {
  return moduleRootsInOrder.flatMap((id) => getModuleProjectIds(id))
}

function replaceWithMap(input: string, map: Array<[RegExp, string]>): string {
  return map.reduce((acc, [pattern, replacement]) => acc.replace(pattern, replacement), input)
}

export function applyVendorSyntaxToProject(project: Project, vendor: VendorSyntax): Project {
  if (vendor === "cisco") return project

  const juniperMap: Array<[RegExp, string]> = [
    [/\bshow ip interface brief\b/gi, "show interfaces terse"],
    [/\bshow running-config\b/gi, "show configuration | display set"],
    [/\bshow vlan brief\b/gi, "show vlans"],
    [/\bwrite memory\b/gi, "commit"],
    [/\bcopy running-config startup-config\b/gi, "commit"],
    [/\binterface GigabitEthernet(\d+)\/(\d+)(?:\.(\d+))?\b/gi, "interfaces ge-$1/$2/$3"],
    [/\bno shutdown\b/gi, "set interfaces <ifd> disable delete"]
  ]

  const aristaMap: Array<[RegExp, string]> = [
    [/\bshow ip interface brief\b/gi, "show ip interface brief"],
    [/\bshow running-config\b/gi, "show running-config"],
    [/\bshow vlan brief\b/gi, "show vlan"],
    [/\bwrite memory\b/gi, "copy running-config startup-config"],
    [/\binterface GigabitEthernet/gi, "interface Ethernet"]
  ]

  const map = vendor === "juniper" ? juniperMap : aristaMap
  const rewrite = (text: string): string => replaceWithMap(text, map)

  return {
    ...project,
    emulationSoftware: `${project.emulationSoftware} (${vendor.toUpperCase()} syntax mode)`,
    scenario: rewrite(project.scenario),
    objective: rewrite(project.objective),
    tasks: project.tasks.map((task) => ({
      ...task,
      instruction: rewrite(task.instruction),
      hint: rewrite(task.hint),
      validation: {
        ...task.validation,
        description: rewrite(task.validation.description)
      }
    }))
  }
}
