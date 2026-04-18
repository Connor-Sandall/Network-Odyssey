export type Difficulty = "easy" | "medium" | "hard"
export type VendorSyntax = "cisco" | "juniper" | "arista"

export interface TaskItem {
  id: string
  orderIndex: number
  instruction: string
  hint: string
  validation: { type: string; value: string; description: string }
}

export interface Project {
  id: string
  title: string
  difficulty: Difficulty
  xpReward: number
  track: string
  topology: { startingState: string; endingState: string; diagramRef: string | null; devices: string[] }
  emulationSoftware: string
  scenario: string
  objective: string
  tasks: TaskItem[]
}

export interface Module {
  id: string
  orderIndex: number
  title: string
  description: string
  cardDescription?: string
  projectCount: number
  totalXP: number
  PantheonState?: string
  comingSoon?: boolean
}

export interface Track {
  id: string
  orderIndex: number
  title: string
  subtitle?: string
  description: string
  cardDescription?: string
  icon?: string
  color: string
  totalXP?: number
  moduleCount?: number
  comingSoon?: boolean
}
