import { useState } from 'react'

/** Single-open accessible accordion. items: [{ q, a }] */
export default function Accordion({ items }) {
  const [open, setOpen] = useState(-1)
  return (
    <div className="divide-y divide-border border-b border-border">
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-6 py-[19px] text-left text-base font-medium text-ink"
              >
                {item.q}
                <span aria-hidden="true" className="shrink-0 text-lg leading-none text-primary">{isOpen ? '−' : '+'}</span>
              </button>
            </h3>
            <div id={`faq-${i}`} role="region" hidden={!isOpen} className="pb-6 pr-10 leading-7 text-muted-foreground">{item.a}</div>
          </div>
        )
      })}
    </div>
  )
}
