import type { ReactNode } from 'react'
import { KiroGhost } from './KiroGhost'
import { PixelCloud } from './PixelCloud'

/** Ghost on a cloud with one short line. Used for empty cart, no results, 404. */
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="ghost-seat">
        <span className="ghost-bob"><KiroGhost size={44} /></span>
        <PixelCloud width={110} />
      </div>
      <p>{children}</p>
    </div>
  )
}

export const Loading = () => (
  <p className="loading muted" role="status"><span className="cloud-bob"><PixelCloud width={44} /></span> Loading</p>
)
