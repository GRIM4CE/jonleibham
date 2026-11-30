import type { ReactNode } from 'react'

export function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="dsc-group">
      <span className="dsc-label">{label}</span>
      <div className="dsc-row">{children}</div>
    </div>
  )
}
