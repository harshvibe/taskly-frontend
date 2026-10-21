import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleAlert } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout'
import PasswordInput from '../components/auth/PasswordInput'
import Button from '../components/ui/Button'
import { Field } from '../components/ui/Form'
import { useAuth } from '../context/AuthContext'

// Same rules as the Spring Boot RegisterRequest, so most mistakes are caught before the request.
function validate({ username, email, password }) {
  const errors = {}
  const name = username.trim()
  if (!name) errors.username = 'Choose a username.'
  else if (name.length < 3 || name.length > 50) errors.username = 'Use 3 to 50 characters.'
  else if (!/^[A-Za-z0-9_.-]+$/.test(name)) errors.username = "Use only letters, digits, '.', '_' and '-'."

  if (!email.trim()) errors.email = 'Enter your email address.'
  else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email address.'

  if (!password) errors.password = 'Choose a password.'
  else if (password.length < 8 || password.length > 72) errors.password = 'Use 8 to 72 characters.'
  return errors
}

export default function RegisterPage() {
  const { register } = useAuth()
  const [values, setValues] = useState({ username: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await register({ username: values.username.trim(), email: values.email.trim(), password: values.password })
    } catch (error) {
      const fromServer = { ...error.fieldErrors }
      // 409 messages are "Username is already taken" / "Email is already registered"
      if (error.status === 409) {
        if (/username/i.test(error.message)) fromServer.username = error.message
        else if (/email/i.test(error.message)) fromServer.email = error.message
      }
      setErrors(fromServer)
      setFormError(Object.keys(fromServer).length > 0 && error.status !== 0 ? '' : error.message)
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute, and your tasks stay private to you."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl bg-danger-soft px-3.5 py-3 text-sm leading-5 font-medium text-danger">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {formError}
          </div>
        )}

        <Field label="Username" error={errors.username} hint="Letters, digits, '.', '_' and '-'.">
          {(props) => (
            <input {...props} type="text" autoComplete="username" autoFocus value={values.username} onChange={set('username')} />
          )}
        </Field>

        <Field label="Email" error={errors.email}>
          {(props) => <input {...props} type="email" autoComplete="email" value={values.email} onChange={set('email')} />}
        </Field>

        <Field label="Password" error={errors.password} hint="At least 8 characters.">
          {(props) => (
            <PasswordInput fieldProps={props} autoComplete="new-password" value={values.password} onChange={set('password')} />
          )}
        </Field>

        <Button type="submit" loading={submitting} className="w-full">
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}
