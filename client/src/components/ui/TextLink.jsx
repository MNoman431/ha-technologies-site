import Icon from './Icon.jsx'
import SmartLink from './SmartLink.jsx'

/** Teal text link with a trailing ↗ arrow. */
export default function TextLink({ href = '#contact', children, className = '' }) {
  return (
    <SmartLink href={href} className={`inline-flex items-center gap-2.5 text-sm font-semibold text-primary hover:underline ${className}`}>
      {children}
      <Icon name="arrow-up-right" size={14} />
    </SmartLink>
  )
}
