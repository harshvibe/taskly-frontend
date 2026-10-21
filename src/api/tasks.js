import { readClaims } from '../lib/jwt'
import { request, tokenStore } from './client'
import { loadExtras, saveExtras } from './extras'

// The UI works with one task shape:
//   { id, title, description, status: TODO | IN_PROGRESS | DONE, priority: LOW | MEDIUM | HIGH, dueDate: 'yyyy-MM-dd' | null }
//
// Basic mode (default): the backend stores { title, description, completed }.
//   status DONE <-> completed = true. Priority, due date and IN_PROGRESS live in browser storage (extras.js).
// Extended mode (VITE_API_EXTENDED_TASKS=true): the backend stores and returns all fields itself.

const EXTENDED = import.meta.env.VITE_API_EXTENDED_TASKS === 'true'

export const storesExtrasInBrowser = !EXTENDED

const currentUserId = () => readClaims(tokenStore.get())?.userId ?? 'anonymous'

function fromServer(raw, extras) {
  if (EXTENDED) {
    return {
      id: raw.id,
      title: raw.title,
      description: raw.description ?? '',
      status: raw.status ?? (raw.completed ? 'DONE' : 'TODO'),
      priority: raw.priority ?? 'MEDIUM',
      dueDate: raw.dueDate ?? null,
    }
  }
  const extra = extras[raw.id] ?? {}
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description ?? '',
    status: raw.completed ? 'DONE' : extra.status === 'IN_PROGRESS' ? 'IN_PROGRESS' : 'TODO',
    priority: extra.priority ?? 'MEDIUM',
    dueDate: extra.dueDate ?? null,
  }
}

function toServer(input) {
  const body = {
    title: input.title,
    description: input.description,
    completed: input.status === 'DONE',
  }
  if (EXTENDED) {
    body.status = input.status
    body.priority = input.priority
    body.dueDate = input.dueDate
  }
  return body
}

function rememberExtras(id, input) {
  if (EXTENDED) return
  const userId = currentUserId()
  const extras = loadExtras(userId)
  extras[id] = { status: input.status, priority: input.priority, dueDate: input.dueDate }
  saveExtras(userId, extras)
}

export async function listTasks(signal) {
  const rows = await request('/api/tasks', { signal })
  if (EXTENDED) return rows.map((row) => fromServer(row, {}))

  const userId = currentUserId()
  const extras = loadExtras(userId)
  // forget extras of tasks that no longer exist (deleted elsewhere)
  const alive = new Set(rows.map((row) => String(row.id)))
  const pruned = Object.fromEntries(Object.entries(extras).filter(([id]) => alive.has(id)))
  if (Object.keys(pruned).length !== Object.keys(extras).length) saveExtras(userId, pruned)

  return rows.map((row) => fromServer(row, pruned))
}

export async function createTask(input) {
  const raw = await request('/api/tasks', { method: 'POST', body: toServer(input) })
  rememberExtras(raw.id, input)
  return fromServer(raw, { [raw.id]: input })
}

export async function updateTask(id, input) {
  const raw = await request(`/api/tasks/${id}`, { method: 'PUT', body: toServer(input) })
  rememberExtras(raw.id, input)
  return fromServer(raw, { [raw.id]: input })
}

export async function deleteTask(id) {
  await request(`/api/tasks/${id}`, { method: 'DELETE' })
  if (EXTENDED) return
  const userId = currentUserId()
  const extras = loadExtras(userId)
  delete extras[id]
  saveExtras(userId, extras)
}
