import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// A password input with a show/hide button. `props` come from <Field>.
export default function PasswordInput({ fieldProps, ...rest }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input {...fieldProps} {...rest} type={visible ? 'text' : 'password'} className={`${fieldProps.className} pr-12`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink"
      >
        {visible ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
      </button>
    </div>
  )
}
