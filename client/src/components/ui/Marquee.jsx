/**
 * Seamless right-to-left ticker. The list is rendered twice inside one track that slides left by exactly half its width,
 * so the second copy lands where the first started and the loop has no gap. Pauses on hover and keyboard focus; with
 * prefers-reduced-motion it becomes a static, wrapping list (see index.css). The duplicate is aria-hidden so screen readers
 * hear each item once.
 *
 *  items: string[] (or objects with an `id`, drawn by renderItem)   label: accessible name for the group
 *  secondsPerItem: lower = faster   renderItem: (item) => node, for logo/badge items
 *  The gap between items comes from the CSS variable --marquee-gap (default 3rem), settable through className.
 */
export default function Marquee({ items, label, secondsPerItem = 3.2, className = '', renderItem }) {
  const row = (hidden) => (
    <ul className="marquee-list" aria-hidden={hidden || undefined}>
      {items.map((item) =>
        renderItem ? (
          <li key={item.id} className="marquee-item whitespace-nowrap">{renderItem(item)}</li>
        ) : (
          <li key={item} className="marquee-item whitespace-nowrap font-display text-lg font-semibold text-foreground/40 transition-colors hover:text-foreground/75">
            {item}
          </li>
        ),
      )}
    </ul>
  )
  return (
    <div className={`marquee ${className}`} role="group" aria-label={label} style={{ '--marquee-duration': `${Math.round(items.length * secondsPerItem)}s` }}>
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
