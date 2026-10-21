import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as tasksApi from '../api/tasks'

const TasksContext = createContext(null)

export function TasksProvider({ children }) {
  const [tasks, setTasks] = useState([])
  const [phase, setPhase] = useState('loading') // 'loading' | 'ready' | 'error'
  const [error, setError] = useState(null)
  const [pendingIds, setPendingIds] = useState(() => new Set())

  const load = useCallback(async (signal) => {
    try {
      const list = await tasksApi.listTasks(signal)
      setTasks(list)
      setError(null)
      setPhase('ready')
    } catch (err) {
      if (err.name === 'AbortError') return
      setError(err)
      setPhase('error')
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  const reload = useCallback(() => {
    setPhase('loading')
    return load()
  }, [load])

  const markPending = useCallback((id, on) => {
    setPendingIds((current) => {
      const next = new Set(current)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  const create = useCallback(async (input) => {
    const task = await tasksApi.createTask(input)
    setTasks((list) => [task, ...list])
    return task
  }, [])

  const update = useCallback(
    async (id, input) => {
      markPending(id, true)
      try {
        const task = await tasksApi.updateTask(id, input)
        setTasks((list) => list.map((item) => (item.id === id ? task : item)))
        return task
      } finally {
        markPending(id, false)
      }
    },
    [markPending],
  )

  const remove = useCallback(
    async (id) => {
      markPending(id, true)
      try {
        await tasksApi.deleteTask(id)
        setTasks((list) => list.filter((item) => item.id !== id))
      } finally {
        markPending(id, false)
      }
    },
    [markPending],
  )

  const counts = useMemo(
    () => ({
      all: tasks.length,
      inProgress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
      done: tasks.filter((t) => t.status === 'DONE').length,
    }),
    [tasks],
  )

  const value = useMemo(
    () => ({ tasks, phase, error, reload, create, update, remove, pendingIds, counts }),
    [tasks, phase, error, reload, create, update, remove, pendingIds, counts],
  )

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}

export function useTasks() {
  const ctx = useContext(TasksContext)
  if (!ctx) throw new Error('useTasks must be used inside TasksProvider')
  return ctx
}
