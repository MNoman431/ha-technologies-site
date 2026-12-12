import { Link } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'

/** Placeholder for nav destinations that exist on the live site but aren't built here yet. */
export default function ComingSoonPage({ title }) {
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-5 py-20 text-center">
      <p className="eyebrow !mb-0 text-primary">Coming soon</p>
      <h1 className="text-4xl font-medium text-ink">{title}</h1>
      <p className="max-w-md text-muted-foreground">This page is on its way. In the meantime, tell us about your project and we’ll get back to you within one working day.</p>
      <Button as={Link} to="/" arrow={false}>Back to home</Button>
    </section>
  )
}
