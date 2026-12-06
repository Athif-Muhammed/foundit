import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ActionForm } from '@/components/action-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signInAction } from '../actions'

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[60vh] max-w-md px-4 py-12">
        <h1 className="font-heading text-3xl font-bold">Sign in</h1>
        <p className="my-4">Enter your email to receive a sign-in link.</p>
        {error && <p role="alert" className="my-4">Sign-in could not be completed. Request a new link.</p>}
        <ActionForm action={signInAction}>
          <Label htmlFor="email">Email</Label>
          <Input name="email" id="email" type="email" autoComplete="email" required />
          <Button type="submit">Send sign-in link</Button>
        </ActionForm>
      </main>
      <Footer />
    </>
  )
}
