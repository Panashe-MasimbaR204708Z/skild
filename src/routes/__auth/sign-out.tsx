import { useClerk } from '@clerk/tanstack-react-start'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'

export const Route = createFileRoute('/__auth/sign-out')({ component: SignOut })

function SignOut() {
  const { signOut } = useClerk()
  const router = useRouter()

  useEffect(() => {
    signOut().then(() => {
      router.navigate({ to: '/' })
    })
  }, [signOut, router])

  return (
    <div className='flex min-h-screen items-center justify-center'>
      <p className='text-text-muted text-sm'>Signing out…</p>
    </div>
  )
}
