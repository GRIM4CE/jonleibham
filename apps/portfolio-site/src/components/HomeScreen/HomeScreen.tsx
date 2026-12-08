import {
  AvailabilityPill,
  Button,
  Icon,
  LabeledNote,
  Tag,
  tagVariantFor,
} from '@jonleibham/design-system'
import { building } from '../../data/building'
import { metrics, profile } from '../../data/profile'
import { ContributionGraph } from '../ContributionGraph'
import styles from './HomeScreen.module.css'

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
            {index > 0 && <span className={styles.separator} aria-hidden="true" />}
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

      <div className={styles.building}>
        <h2 className={styles.buildingLabel}>Currently building</h2>
        <ul className={styles.builds}>
          {building.map((build) => (
            <li key={build.title} className={styles.build}>
              <h3 className={styles.buildTitle}>{build.title}</h3>
              <p className={styles.buildSummary}>{build.summary}</p>
              <ul className={styles.buildStack} aria-label={`${build.title} tech stack`}>
                {build.stack.map((tech) => (
                  <li key={tech}>
                    <Tag variant={tagVariantFor(tech)} size="sm">
                      {tech}
                    </Tag>
                  </li>
                ))}
              </ul>
              {build.source && (
                <a
                  className={styles.buildSource}
                  href={build.source}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="github" size={14} />
                  Source on GitHub
                  <span className="sr-only"> for {build.title} (opens in a new tab)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>

      <ContributionGraph className={styles.activity} />

      <LabeledNote label="Now" className={styles.now}>
        {profile.now}
      </LabeledNote>
    </section>
  )
}
