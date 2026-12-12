import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ActionForm } from '@/components/action-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signInAction } from '../actions'

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
        <Card className="w-full">
          <CardHeader>
            <h1 className="font-heading text-2xl font-semibold leading-none tracking-tight">Sign in</h1>
            <CardDescription>Enter your email to receive a sign-in link.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                Sign-in could not be completed. Request a new link.
              </p>
            )}
            <ActionForm action={signInAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input name="email" id="email" type="email" autoComplete="email" placeholder="you@campus.edu" required />
              </div>
              <Button type="submit" className="min-h-11 w-full">Send sign-in link</Button>
            </ActionForm>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  )
}
