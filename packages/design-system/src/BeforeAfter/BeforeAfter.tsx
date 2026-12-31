import diagram from '../diagram.module.css'
import styles from './BeforeAfter.module.css'

export interface BeforeAfterBox {
  name: string
  holds?: { name: string; state: 'atRisk' | 'safe' }
}

export type BeforeAfterRow = [BeforeAfterBox] | [BeforeAfterBox, BeforeAfterBox]

export interface BeforeAfterSide {
  rows: [BeforeAfterRow] | [BeforeAfterRow, BeforeAfterRow]
  caption: string
}

export interface BeforeAfterProps {
  label: string
  before: BeforeAfterSide
  after: BeforeAfterSide
  className?: string
}

export function BeforeAfter({ label, before, after, className = '' }: BeforeAfterProps) {
  return (
    <figure className={[styles.figure, className].filter(Boolean).join(' ')} aria-label={label}>
      <div className={styles.sides}>
        <Side label="Before" side={before} />
        <Side label="After" side={after} />
      </div>
    </figure>
  )
}

function Side({ label, side }: { label: string; side: BeforeAfterSide }) {
  const [first, second] = side.rows
  return (
    <div className={styles.side}>
      <p className={diagram.label}>{label}</p>
      <div className={styles.stack}>
        <Row row={first} />
        {second && (
          <>
            <svg className={styles.sync} viewBox="0 0 22 22" aria-hidden="true">
              <path d="M7 19V4M3.5 7.5 7 4l3.5 3.5M15 3v15M11.5 14.5 15 18l3.5-3.5" />
            </svg>
            <Row row={second} />
          </>
        )}
      </div>
      <p className={styles.caption}>{side.caption}</p>
    </div>
  )
}

function Row({ row }: { row: BeforeAfterRow }) {
  return (
    <div className={row.length === 2 ? styles.pair : undefined}>
      {row.map((box) => (
        <div key={box.name} className={`${diagram.node} ${styles.box}`}>
          {box.name}
          {box.holds && (
            <span className={`${styles.held} ${styles[box.holds.state]}`}>{box.holds.name}</span>
          )}
        </div>
      ))}
    </div>
  )
}
