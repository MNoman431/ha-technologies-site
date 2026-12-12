import { Link } from 'react-router-dom'

/** Internal page paths ('/about-us/') use the router; anchors, hashes and external URLs use <a>. */
export default function SmartLink({ href, children, ...props }) {
  const internal = href.startsWith('/') && !href.includes('#')
  return internal ? <Link to={href} {...props}>{children}</Link> : <a href={href} {...props}>{children}</a>
}
