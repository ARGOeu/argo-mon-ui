import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface ArrowLinkProps {
  to: string
  children: ReactNode
}

const ArrowLink = ({ to, children }: ArrowLinkProps) => (
  <Link to={to} className="group hover:text-brand">
    <span className="group-hover:underline">{children}</span>
    <ArrowUpRight
      aria-hidden="true"
      className="ml-1 inline size-3.5 align-middle text-subtle group-hover:text-brand"
    />
  </Link>
)

export default ArrowLink
