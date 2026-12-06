import { ActionForm } from '@/components/action-form'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { reportAbuseAction } from '@/app/actions'

export function AbuseForm({ id, kind }: { id: string; kind: 'listing' | 'claim' }) {
  return (
    <details>
      <summary className="cursor-pointer py-3 text-sm underline">Report this {kind}</summary>
      <ActionForm action={reportAbuseAction}>
        <input type="hidden" name="target" value={id} />
        <input type="hidden" name="kind" value={kind} />
        <Label htmlFor={`reason-${id}`}>Reason for reporting</Label>
        <Textarea id={`reason-${id}`} name="reason" required minLength={5} maxLength={2000} />
        <Button type="submit" variant="outline">Submit report</Button>
      </ActionForm>
    </details>
  )
}
