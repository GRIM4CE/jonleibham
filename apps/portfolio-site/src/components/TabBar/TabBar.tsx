import { AvailabilityPill, Button, Icon, type IconName } from '@jonleibham/design-system'
import { profile } from '../../data/profile'
import styles from './TabBar.module.css'

type ScreenId = 'home' | 'work' | 'career' | 'about'

interface TabBarProps {
  current?: ScreenId
  base?: string
}

interface Destination {
  id: ScreenId
  label: string
  icon: IconName
}

const destinations: Destination[] = [
  { id: 'home', label: 'Overview', icon: 'home' },
  { id: 'work', label: 'Work', icon: 'layoutGrid' },
  { id: 'career', label: 'Career', icon: 'briefcase' },
  { id: 'about', label: 'About', icon: 'user' },
]

/**
 * Primary navigation: a bottom tab bar on mobile, a left rail from 768 up.
 *
 * One component rather than two. A separate rail would put a second `nav`
 * landmark carrying the same links into the static HTML, and both would be
 * present on every screen — there is no JavaScript to choose between them. So
 * the rail furniture (availability pill, contact actions) lives here and is
 * simply hidden below 768.
 *
 * Each tab is a plain anchor to a screen's id — the whole routing story with no
 * JavaScript. Which tab reads as active is decided in App.module.css from the
 * `data-tab` attribute, since only the URL knows where we are.
 *
 * `aria-current` is static: without a client bundle it cannot follow the hash,
 * so the main page names Home, its initial state. A standalone page passes the
 * tab it belongs under, and `/` as the base for links back to the main page.
 */
export function TabBar({ current = 'home', base = '' }: TabBarProps) {
  return (
    <nav className={styles.tabs} aria-label="Primary">
      <ul className={styles.destinations}>
        {destinations.map((destination) => (
          <li key={destination.id}>
            <a
              className={styles.tab}
              href={`${base}#${destination.id}`}
              data-tab={destination.id}
              aria-current={destination.id === current ? 'page' : undefined}
            >
              <Icon name={destination.icon} size={22} className={styles.icon} />
              <span className={styles.label}>{destination.label}</span>
            </a>
          </li>
        ))}

        <li>
          <a
            className={styles.tab}
            href={profile.links.storybook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Storybook (opens in a new tab)"
          >
            <Icon name="storybook" size={20} className={styles.icon} />
            <span className={styles.label}>Storybook</span>
          </a>
        </li>
      </ul>

      <div className={styles.foot}>
        <AvailabilityPill className={styles.availability}>{profile.availability}</AvailabilityPill>
        <div className={styles.contact}>
          <Button
            as="a"
            href={profile.links.email}
            variant="outline"
            size="md"
            className={styles.contactAction}
          >
            Email
          </Button>
          <Button
            as="a"
            href={profile.links.linkedin}
            variant="icon"
            size="md"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile (opens in a new tab)"
            className={styles.contactAction}
          >
            <Icon name="linkedin" size={17} />
          </Button>
          <Button
            as="a"
            href={profile.links.github}
            variant="icon"
            size="md"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile (opens in a new tab)"
            className={styles.contactAction}
          >
            <Icon name="github" size={17} />
          </Button>
          <Button
            as="a"
            href={profile.links.masterdev}
            variant="icon"
            size="md"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="master.dev course profile (opens in a new tab)"
            className={styles.contactAction}
          >
            <Icon name="graduationCap" size={17} />
          </Button>
        </div>
      </div>
    </nav>
  )
}
