import { useState } from 'react'
import { CircleAlert, X } from 'lucide-react'
import { DESCRIPTION_MAX, PRIORITIES, STATUSES, TITLE_MAX } from '../../lib/constants'
import { isoDateFromToday } from '../../lib/dates'
import Button from '../ui/Button'
import { CharCounter, Field, SegmentedControl } from '../ui/Form'

const QUICK_DATES = [
  { label: 'Today', offset: 0 },
  { label: 'Tomorrow', offset: 1 },
  { label: 'Next week', offset: 7 },
]

function validate(values) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Enter a title for this task.'
  else if (values.title.trim().length > TITLE_MAX) errors.title = `Keep the title under ${TITLE_MAX} characters.`
  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `Keep the description under ${DESCRIPTION_MAX} characters.`
  }
  return errors
}

export default function TaskForm({ task, defaults, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? defaults?.status ?? 'TODO',
    priority: task?.priority ?? defaults?.priority ?? 'MEDIUM',
    dueDate: task?.dueDate ?? '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (field) => (value) => {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        status: values.status,
        priority: values.priority,
        dueDate: values.dueDate || null,
      })
    } catch (error) {
      // field errors come from Spring's validation response: { errors: { title: '...' } }
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) setErrors(error.fieldErrors)
      setFormError(error.message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 px-5 pt-5 pb-5 sm:px-7 sm:pb-7">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-danger-soft px-3.5 py-3 text-sm leading-5 font-medium text-danger"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {formError}
        </div>
      )}

      <Field label="Title" error={errors.title} counter={<CharCounter value={values.title} max={TITLE_MAX} />}>
        {(props) => (
          <input
            {...props}
            data-autofocus
            type="text"
            autoComplete="off"
            placeholder="What needs to get done?"
            value={values.title}
            onChange={(event) => set('title')(event.target.value)}
          />
        )}
      </Field>

      <Field
        label="Description"
        error={errors.description}
        counter={<CharCounter value={values.description} max={DESCRIPTION_MAX} />}
      >
        {(props) => (
          <textarea
            {...props}
            rows={3}
            placeholder="Add notes, links or context (optional)"
            value={values.description}
            onChange={(event) => set('description')(event.target.value)}
            className={`${props.className} resize-y`}
          />
        )}
      </Field>

      <SegmentedControl legend="Status" name="status" value={values.status} onChange={set('status')} options={STATUSES} />
      <SegmentedControl
        legend="Priority"
        name="priority"
        value={values.priority}
        onChange={set('priority')}
        options={PRIORITIES}
      />

      <div>
        <Field label="Due date">
          {(props) => (
            <input
              {...props}
              type="date"
              value={values.dueDate}
              onChange={(event) => set('dueDate')(event.target.value)}
            />
          )}
        </Field>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_DATES.map((quick) => (
            <button
              key={quick.label}
              type="button"
              onClick={() => set('dueDate')(isoDateFromToday(quick.offset))}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              {quick.label}
            </button>
          ))}
          {values.dueDate && (
            <button
              type="button"
              onClick={() => set('dueDate')('')}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <X className="size-3.5" aria-hidden="true" />
              Clear date
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {task ? 'Save changes' : 'Create task'}
        </Button>
      </div>
    </form>
  )
}
