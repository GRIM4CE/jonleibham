import { AvailabilityPill, Button, Icon, LabeledNote } from '@jonleibham/design-system'
import { metrics, profile } from '../../data/profile'
import { projects } from '../../data/projects'
import styles from './HomeScreen.module.css'

const latest = projects.find((project) => project.featured) ?? projects[0]

/**
 * Who Jon is, three numbers that prove it, and two ways to act — the twenty
 * second read a hiring manager gives a portfolio.
 */
export function HomeScreen() {
  return (
    <section id="home" data-screen="home" className={styles.screen} aria-label="Overview">
      <header className={styles.brandRow}>
        <AvailabilityPill className={styles.availability}>{profile.availability}</AvailabilityPill>
      </header>

      <div className={styles.hero}>
        <h1 className={styles.title}>
          {profile.firstName}
          <br />
          {profile.lastName}
        </h1>
        <p className={styles.role}>{profile.title}</p>
        <p className={styles.location}>{profile.location}</p>
        <p className={styles.positioning}>{profile.positioning}</p>
      </div>

      <ul className={styles.employers}>
        {profile.employers.map((employer, index) => (
          <li key={employer} className={styles.employer}>
            {index > 0 && <i className={styles.separator} aria-hidden="true" />}
            {employer}
          </li>
        ))}
      </ul>

      <dl className={styles.metrics}>
        {metrics.map((metric) => (
          <div key={metric.label} className={styles.metric}>
            <dt className={styles.metricLabel}>{metric.label}</dt>
            <dd className={styles.metricValue}>
              {metric.value}
              <span className={styles.metricUnit}>{metric.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className={styles.actions}>
        <Button as="a" href="#work" size="xl" block>
          See the work
          <Icon name="arrowUpRight" size={17} />
        </Button>
        <Button as="a" href={profile.links.email} variant="outline" size="xl" block>
          Get in touch
        </Button>
      </div>

      <a className={styles.latest} href={`#p-${latest.id}`}>
        <span className={styles.latestMeta}>
          <span className={styles.latestLabel}>Latest</span>
          <span className={styles.latestDate}>{latest.shipped}</span>
        </span>
        <span className={styles.latestBody}>
          <span className={styles.latestTitle}>{latest.title}</span>
          <span className={styles.latestBlurb}>{latest.blurb}</span>
        </span>
        <Icon name="chevronRight" size={18} className={styles.latestChevron} />
      </a>

      <LabeledNote label="Now" className={styles.now}>
        {profile.now}
      </LabeledNote>
    </section>
  )
}
