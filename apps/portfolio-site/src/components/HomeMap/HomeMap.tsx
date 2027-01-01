import type { MapView } from '../../data/mapSearchMaps'
import styles from './HomeMap.module.css'

const TILE = 480
const STREETS =
  'M-20 70H500M-20 170H500M-20 330H500M-20 420H500M60 -20V500M160 -20V500M330 -20V500M430 -20V500M160 250H330M245 170V330'
const RIVER = 'M250 -480Q330 -360 250 -240T250 0T250 240T250 480T250 720'
const HIGHWAY = 'M-60 540L540 -60M-60 60L60 -60M420 540L540 420'

const streetNames = [
  { name: 'Oak St', x: 110, y: 70 },
  { name: 'Maple Ave', x: 380, y: 170 },
  { name: 'Cedar St', x: 110, y: 420 },
  { name: '3rd St', x: 330, y: 250, upright: true },
  { name: '1st St', x: 60, y: 250, upright: true },
]

export interface HomeMapProps {
  view: MapView
  label: string
}

export function HomeMap({ view, label }: HomeMapProps) {
  const ground = `map-${view.id}`

  return (
    <svg className={styles.map} role="img" aria-label={label}>
      <g aria-hidden="true">
        <defs>
          <pattern
            id={ground}
            x={view.pan?.x}
            y={view.pan?.y}
            width={TILE}
            height={TILE}
            patternUnits="userSpaceOnUse"
          >
            <rect className={styles.land} width={TILE} height={TILE} />
            <rect className={styles.park} x="66" y="176" width="88" height="148" rx="4" />
            <rect className={styles.park} x="336" y="336" width="88" height="78" rx="4" />
            <path className={styles.water} d={RIVER} />
            <path className={styles.streetEdge} d={STREETS} />
            <path className={styles.street} d={STREETS} />
            <path className={styles.highwayEdge} d={HIGHWAY} />
            <path className={styles.highway} d={HIGHWAY} />
            {streetNames.map(({ name, x, y, upright }) => (
              <text
                key={name}
                className={styles.streetName}
                x={x}
                y={y}
                transform={upright ? `rotate(-90 ${x} ${y})` : undefined}
              >
                {name}
              </text>
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${ground})`} />
        {view.pins.map(([left, top, text]) => (
          <svg key={`${left} ${top}`} className={styles.place} x={`${left}%`} y={`${top}%`}>
            {typeof text === 'number' ? (
              <g className={styles.pin}>
                <circle r="13" />
                <text className={styles.count}>{text}</text>
              </g>
            ) : (
              <g className={styles.pin}>
                <rect x="-18" y="-9" width="36" height="18" rx="5" />
                <text>{text}</text>
              </g>
            )}
          </svg>
        ))}
      </g>
    </svg>
  )
}
