import { Link } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'

export default function NotFoundPage() {
  return (
    <section className="container-page flex min-h-[70vh] flex-col items-center justify-center gap-6 pt-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-strong">404</p>
      <h1 className="text-4xl font-bold text-ink">Page not found</h1>
      <Button as={Link} to="/">Back to home</Button>
    </section>
  )
}
