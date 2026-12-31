import { BeforeAfter, Button, FlowDiagram, Icon } from '@jonleibham/design-system'
import type { CaseStudy } from '../../data/caseStudies'
import styles from './CaseStudyScreen.module.css'

export function CaseStudyScreen({ study }: { study: CaseStudy }) {
  const { flow, parts } = study
  const { hiddenWork, visibleWork } = flow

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
        {study.intro.map((paragraph) => (
          <p key={paragraph} className={styles.intro}>
            {paragraph}
          </p>
        ))}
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

      <FlowDiagram
        className={styles.flow}
        title={flow.title}
        steps={flow.steps}
        hiddenWork={{
          throughStep: hiddenWork.throughStep,
          title: parts[hiddenWork.part - 1].title,
          text: hiddenWork.text,
          href: `#part-${hiddenWork.part}`,
        }}
        visibleWork={{
          step: visibleWork.step,
          title: parts[visibleWork.part - 1].title,
          text: visibleWork.text,
          href: `#part-${visibleWork.part}`,
        }}
      />

      {parts.map((part, index) => {
        const number = index + 1
        return (
          <section key={part.title} id={`part-${number}`} className={styles.part}>
            <p className={styles.number}>
              {number} of {parts.length}
            </p>
            <h2 className={styles.heading}>{part.title}</h2>
            {number === visibleWork.part && (
              <p className={`${styles.where} ${styles.onScreen}`}>
                On screen · step {visibleWork.step} of {flow.steps.length}
              </p>
            )}
            {number === hiddenWork.part && (
              <p className={styles.where}>
                Behind the scenes · steps 1 to {hiddenWork.throughStep} of {flow.steps.length}
              </p>
            )}
            <div className={styles.columns}>
              <Passage title="The problem" text={part.problem} />
              <Passage title="What changed" text={part.changed} />
            </div>
            <PartPicture picture={part.picture} />
            <div className={styles.columns}>
              <Passage title="The trade-off" text={part.tradeOff} />
              <Passage title="The outcome" text={part.outcome} />
            </div>
          </section>
        )
      })}
    </section>
  )
}

function Passage({ title, text }: { title: string; text: string[] }) {
  return (
    <div>
      <h3 className={styles.subheading}>{title}</h3>
      {text.map((paragraph) => (
        <p key={paragraph} className={styles.text}>
          {paragraph}
        </p>
      ))}
    </div>
  )
}

function PartPicture({ picture }: { picture: CaseStudy['parts'][number]['picture'] }) {
  if (picture.kind === 'diagram') {
    return <BeforeAfter className={styles.diagram} {...picture.diagram} />
  }

  const { before, after } = picture
  return (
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
  )
}
