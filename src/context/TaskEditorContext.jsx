import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import TaskForm from '../components/tasks/TaskForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Modal from '../components/ui/Modal'
import { useTasks } from './TasksContext'
import { useToast } from './ToastContext'

const TaskEditorContext = createContext(null)

/**
 * Owns the create/edit modal and the delete confirmation, so any page or button
 * can open them with openCreate(), openEdit(task) or requestDelete(task).
 */
export function TaskEditorProvider({ children }) {
  const { create, update, remove } = useTasks()
  const toast = useToast()

  const [editor, setEditor] = useState({ open: false, task: null, defaults: null })
  const [deleting, setDeleting] = useState(null)
  const [deletePending, setDeletePending] = useState(false)

  const openCreate = useCallback((defaults = null) => setEditor({ open: true, task: null, defaults }), [])
  const openEdit = useCallback((task) => setEditor({ open: true, task, defaults: null }), [])
  const closeEditor = useCallback(() => setEditor((current) => ({ ...current, open: false })), [])
  const requestDelete = useCallback((task) => setDeleting(task), [])

  // Errors thrown here are shown inside the form, which stays open so nothing typed is lost.
  async function handleSubmit(input) {
    if (editor.task) {
      await update(editor.task.id, input)
      toast.success('Task updated')
    } else {
      await create(input)
      toast.success('Task created')
    }
    closeEditor()
  }

  async function confirmDelete() {
    setDeletePending(true)
    try {
      await remove(deleting.id)
      toast.success('Task deleted')
      setDeleting(null)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setDeletePending(false)
    }
  }

  const value = useMemo(
    () => ({ openCreate, openEdit, requestDelete }),
    [openCreate, openEdit, requestDelete],
  )

  return (
    <TaskEditorContext.Provider value={value}>
      {children}

      <Modal
        open={editor.open}
        onClose={closeEditor}
        title={editor.task ? 'Edit task' : 'New task'}
        description={editor.task ? 'Update the details, then save.' : 'Add a task and set when it is due.'}
      >
        {/* key resets the form every time the modal opens for a different task */}
        <TaskForm
          key={editor.task?.id ?? 'new'}
          task={editor.task}
          defaults={editor.defaults}
          onSubmit={handleSubmit}
          onCancel={closeEditor}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this task?"
        description={deleting ? `"${deleting.title}" will be removed for good. This can't be undone.` : ''}
        confirmLabel="Delete task"
        pending={deletePending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </TaskEditorContext.Provider>
  )
}

export function useTaskEditor() {
  const ctx = useContext(TaskEditorContext)
  if (!ctx) throw new Error('useTaskEditor must be used inside TaskEditorProvider')
  return ctx
}
