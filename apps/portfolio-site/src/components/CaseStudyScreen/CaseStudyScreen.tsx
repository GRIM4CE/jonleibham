import { Button, Icon } from '@jonleibham/design-system'
import type { CaseStudy } from '../../data/caseStudies'
import { profile } from '../../data/profile'
import styles from './CaseStudyScreen.module.css'

export function CaseStudyScreen({ study }: { study: CaseStudy }) {
  const { before, after } = study.feed
  const { diagram } = study.storage

  return (
    <section className={styles.screen} aria-label={study.title}>
      <div className={styles.nav}>
        <Button as="a" href="/#work" variant="icon" size="md" aria-label="Back to selected work">
          <Icon name="arrowLeft" size={18} />
        </Button>
        <span className={styles.kind}>{study.kind}</span>
        <Button
          as="a"
          href={study.href}
          variant="icon"
          size="md"
          aria-label="Link to this case study"
        >
          <Icon name="share" size={17} />
        </Button>
      </div>

      <div className={styles.head}>
        <span className={styles.client}>{study.client}</span>
        <h1 className={styles.title}>{study.title}</h1>
        <p className={styles.intro}>{study.intro}</p>
      </div>

      <dl className={styles.result}>
        <dt className={styles.label}>{study.result.label}</dt>
        <dd className={styles.figures}>
          <span className={styles.from}>{study.result.from}</span>
          <span className={styles.arrow} aria-hidden="true">
            →
          </span>
          <span className="sr-only"> to </span>
          <span className={styles.to}>{study.result.to}</span>
        </dd>
      </dl>

      <div className={styles.block}>
        <h2 className={styles.heading}>Why we rebuilt it</h2>
        <div className={styles.columns}>
          {study.reasons.map((reason, index) => (
            <div key={reason.title}>
              <p className={styles.label}>Reason {index + 1}</p>
              <h3 className={styles.subheading}>{reason.title}</h3>
              <p className={styles.text}>{reason.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.block}>
        <h2 className={styles.heading}>What changed</h2>
        <div className={styles.change}>
          <h3 className={styles.subheading}>{study.feed.title}</h3>
          <p className={styles.text}>{study.feed.text}</p>
          <div className={styles.media}>
            <figure className={styles.figure}>
              <figcaption className={styles.label}>Before</figcaption>
              <img
                className={styles.screenshot}
                src={before.src}
                alt={before.label}
                width={before.width}
                height={before.height}
                loading="lazy"
              />
            </figure>
            <figure className={styles.figure}>
              <figcaption className={styles.label}>After</figcaption>
              <video
                className={styles.screenshot}
                src={after.src}
                poster={after.poster}
                aria-label={after.label}
                width={after.width}
                height={after.height}
                preload="none"
                controls
                muted
                playsInline
              />
            </figure>
          </div>
        </div>
        <div className={styles.change}>
          <h3 className={styles.subheading}>{study.storage.title}</h3>
          <p className={styles.text}>{study.storage.text}</p>
          <div className={styles.diagram} role="group" aria-label={diagram.label}>
            <div className={styles.panel}>
              <p className={styles.label}>Before</p>
              <div className={styles.stage}>
                {diagram.before.devices.map((device) => (
                  <div key={device} className={styles.box}>
                    {device}
                    <span className={`${styles.saved} ${styles.atRisk}`}>{diagram.item}</span>
                  </div>
                ))}
              </div>
              <p className={styles.caption}>{diagram.before.caption}</p>
            </div>
            <div className={styles.panel}>
              <p className={styles.label}>After</p>
              <div className={styles.stage}>
                <div className={styles.devices}>
                  {diagram.after.devices.map((device) => (
                    <div key={device} className={styles.box}>
                      {device}
                    </div>
                  ))}
                </div>
                <svg className={styles.sync} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 20V4M4 7l3-3 3 3M17 4v16M14 17l3 3 3-3" />
                </svg>
                <div className={styles.box}>
                  {diagram.after.store}
                  <span className={`${styles.saved} ${styles.safe}`}>{diagram.item}</span>
                </div>
              </div>
              <p className={styles.caption}>{diagram.after.caption}</p>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.block}>
        <h2 className={styles.heading}>My part</h2>
        <ul className={styles.part}>
          {study.part.map((item) => (
            <li key={item} className={styles.partItem}>
              {item}
            </li>
          ))}
        </ul>
        <p className={styles.closing}>
          {study.closing.text}{' '}
          <a className={styles.closingLink} href={profile.links.email}>
            {study.closing.link}
          </a>
          .
        </p>
      </div>
    </section>
  )
}
