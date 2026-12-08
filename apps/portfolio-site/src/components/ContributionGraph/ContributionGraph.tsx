import { Icon } from '@jonleibham/design-system'
import { contributionWeeks, contributions, dayMonthYear, weekdayOf } from '../../data/activity'
import { profile } from '../../data/profile'
import styles from './ContributionGraph.module.css'

const CELL = 10
const PITCH = 13

export interface ContributionGraphProps {
  className?: string
}

export function ContributionGraph({ className = '' }: ContributionGraphProps) {
  const weeks = contributionWeeks(contributions.days)

  return (
    <div className={[styles.graph, className].filter(Boolean).join(' ')}>
      <div className={styles.head}>
        <h2 className={styles.label}>GitHub activity</h2>
        <a
          className={styles.profile}
          href={profile.links.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="github" size={13} />
          Profile
          <span className="sr-only"> on GitHub (opens in a new tab)</span>
        </a>
      </div>
      <svg
        className={styles.calendar}
        viewBox={`0 0 ${weeks.length * PITCH - (PITCH - CELL)} ${7 * PITCH - (PITCH - CELL)}`}
        aria-hidden="true"
        focusable="false"
      >
        {weeks.map((week, column) =>
          week.map(([date, level]) => (
            <rect
              key={date}
              className={styles[`level${level}`]}
              x={column * PITCH}
              y={weekdayOf(date) * PITCH}
              width={CELL}
              height={CELL}
              rx={2}
            />
          )),
        )}
      </svg>
      <p className={styles.summary}>
        <strong className={styles.total}>{contributions.total.toLocaleString('en-US')}</strong>{' '}
        contributions in the year to {dayMonthYear(contributions.to)}
      </p>
    </div>
  )
}
