import AuthCard from '../components/auth/AuthCard.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { formatDate } from '../lib/format.js'

/** Minimal protected page: proves the session works end to end (GET /api/auth/me). */
export default function AccountPage() {
  const { user, logout } = useAuth()
  return (
    <AuthCard eyebrow="Your account" title={`Hello, ${user.name.split(' ')[0]}.`} intro="You’re signed in.">
      <dl className="divide-y divide-border border-y border-border text-[15px]">
        <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Name</dt><dd className="font-medium text-ink">{user.name}</dd></div>
        <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Email</dt><dd className="break-all font-medium text-ink">{user.email}</dd></div>
        <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Member since</dt><dd className="font-medium text-ink">{formatDate(user.createdAt.slice(0, 10))}</dd></div>
      </dl>
      <Button variant="ghost" arrow={false} className="mt-8 w-full" onClick={logout}>Log out</Button>
    </AuthCard>
  )
}
