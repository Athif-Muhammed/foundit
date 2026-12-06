import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '../../../../lib/supabase'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (!code) return NextResponse.redirect(new URL('/signin?error=link', request.url))
  const client = await createServerClient()
  const { data, error } = await client.auth.exchangeCodeForSession(code)
  if (error || !data.user) return NextResponse.redirect(new URL('/signin?error=link', request.url))
  return NextResponse.redirect(new URL('/dashboard', request.url))
}
