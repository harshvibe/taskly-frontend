import { Circle, CircleCheck, CircleDot } from 'lucide-react'
import { HighBars, LowBars, MediumBars } from './priorityIcons'

export const STATUSES = [
  { value: 'TODO', label: 'To do', icon: Circle, tone: 'neutral' },
  { value: 'IN_PROGRESS', label: 'In progress', icon: CircleDot, tone: 'info' },
  { value: 'DONE', label: 'Done', icon: CircleCheck, tone: 'success' },
]

export const PRIORITIES = [
  { value: 'LOW', label: 'Low', icon: LowBars, tone: 'neutral' },
  { value: 'MEDIUM', label: 'Medium', icon: MediumBars, tone: 'warn' },
  { value: 'HIGH', label: 'High', icon: HighBars, tone: 'danger' },
]

export const STATUS_BY_VALUE = Object.fromEntries(STATUSES.map((s) => [s.value, s]))
export const PRIORITY_BY_VALUE = Object.fromEntries(PRIORITIES.map((p) => [p.value, p]))

export const TITLE_MAX = 100
export const DESCRIPTION_MAX = 500
