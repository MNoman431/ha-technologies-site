/** Development only: with no SMTP configured the API returns the code so the flow can be tried without email. */
export default function DevOtp({ code, hint }) {
  return (
    <div className="rounded-sm border border-dashed border-primary/50 bg-accent p-4 text-sm leading-6 text-ink">
      <p className="font-semibold">Development mode</p>
      {code && <p className="text-muted-foreground">No email server is configured, so here is your code: <strong className="tracking-widest text-ink">{code}</strong></p>}
      {hint && <p className="text-muted-foreground">{hint}</p>}
    </div>
  )
}
