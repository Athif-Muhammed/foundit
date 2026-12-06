'use client'

import { useActionState, type ReactNode } from 'react'

export function ActionForm({ action, children, className }: {
  action: (state: string, data: FormData) => Promise<string>
  children: ReactNode
  className?: string
}) {
  const [message, submit, pending] = useActionState(action, '')
  return (
    <form action={submit} className={className}>
      <fieldset disabled={pending} className="space-y-3">
        {children}
      </fieldset>
      <p role="status" className="mt-2 text-sm">{pending ? 'Saving…' : message}</p>
    </form>
  )
}
