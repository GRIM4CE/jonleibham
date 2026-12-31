import diagram from '../diagram.module.css'
import styles from './BeforeAfter.module.css'

export interface BeforeAfterItem {
  name: string
  state: 'atRisk' | 'safe'
}

export interface BeforeAfterBox {
  name: string
  holds?: [BeforeAfterItem] | [BeforeAfterItem, BeforeAfterItem]
}

export type BeforeAfterRow = [BeforeAfterBox] | [BeforeAfterBox, BeforeAfterBox]

export type BeforeAfterArrow = 'down' | 'both'

export type BeforeAfterSide =
  | { rows: [BeforeAfterRow]; caption: string }
  | { rows: [BeforeAfterRow, BeforeAfterRow]; arrow: BeforeAfterArrow; caption: string }

export interface BeforeAfterProps {
  label: string
  before: BeforeAfterSide
  after: BeforeAfterSide
  className?: string
}

const arrowPaths: Record<BeforeAfterArrow, string> = {
  down: 'M11 3v15M7.5 14.5 11 18l3.5-3.5',
  both: 'M7 19V4M3.5 7.5 7 4l3.5 3.5M15 3v15M11.5 14.5 15 18l3.5-3.5',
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
  return (
    <div className={styles.side}>
      <p className={diagram.label}>{label}</p>
      <div className={styles.stack}>
        <Row row={side.rows[0]} />
        {'arrow' in side && (
          <>
            <svg className={styles.arrow} viewBox="0 0 22 22" aria-hidden="true">
              <path d={arrowPaths[side.arrow]} />
            </svg>
            <Row row={side.rows[1]} />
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
          {box.holds?.map((item) => (
            <span key={item.name} className={`${styles.held} ${styles[item.state]}`}>
              {item.name}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
