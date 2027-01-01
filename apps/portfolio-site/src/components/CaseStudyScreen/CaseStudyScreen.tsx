import { BeforeAfter, Button, FlowDiagram, Icon } from '@jonleibham/design-system'
import type { CaseStudy, Picture, Story } from '../../data/caseStudies'
import { HomeBlocks } from '../HomeBlocks'
import { HomeMap } from '../HomeMap'
import styles from './CaseStudyScreen.module.css'

export function CaseStudyScreen({ study }: { study: CaseStudy }) {
  const { flow, parts } = study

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
        <dd className={`${styles.figures} ${study.result.to.length > 6 ? styles.longFigures : ''}`.trim()}>
          <span className={styles.from}>{study.result.from}</span>
          <span className={styles.arrow} aria-hidden="true">
            →
          </span>
          <span className="sr-only"> to </span>
          <span className={styles.to}>{study.result.to}</span>
        </dd>
      </dl>

      {flow ? <FlowOverview flow={flow} parts={parts} /> : <PartList study={study} />}

      {parts.map((part, index) => {
        const number = index + 1
        const hasSteps = 'steps' in part
        return (
          <section key={part.title} id={`part-${number}`} className={styles.part}>
            <p className={styles.number}>
              {number} of {parts.length}
            </p>
            <h2 className={styles.heading}>{part.title}</h2>
            {number === flow?.visibleWork.part && (
              <p className={`${styles.where} ${styles.onScreen}`}>
                On screen · step {flow.visibleWork.step} of {flow.steps.length}
              </p>
            )}
            {number === flow?.hiddenWork.part && (
              <p className={styles.where}>
                Behind the scenes · steps 1 to {flow.hiddenWork.throughStep} of {flow.steps.length}
              </p>
            )}
            {hasSteps ? (
              <>
                <p className={styles.text}>{part.intro}</p>
                {part.steps.map((step) => (
                  <div key={step.title} className={styles.step}>
                    <h3 className={styles.stepHeading}>{step.title}</h3>
                    <StoryPassages story={step} heading="h4" />
                  </div>
                ))}
              </>
            ) : (
              <StoryPassages story={part} heading="h3" />
            )}
            <div className={`${styles.columns} ${hasSteps ? styles.closing : ''}`.trim()}>
              <Passage title="The trade-off" text={part.tradeOff} />
              <Passage title="The outcome" text={part.outcome} />
            </div>
          </section>
        )
      })}
    </section>
  )
}

function FlowOverview({ flow, parts }: { flow: NonNullable<CaseStudy['flow']>; parts: CaseStudy['parts'] }) {
  const { hiddenWork, visibleWork } = flow
  return (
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
  )
}

function PartList({ study }: { study: CaseStudy }) {
  return (
    <nav className={styles.partList} aria-labelledby="parts-title">
      <p id="parts-title" className={styles.label}>
        {study.partsTitle}
      </p>
      <ol className={styles.partLinks}>
        {study.parts.map((part, index) => (
          <li key={part.title}>
            <a className={styles.partLink} href={`#part-${index + 1}`}>
              <span className={styles.partNumber}>{index + 1}</span> {part.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

type Heading = 'h3' | 'h4'

function StoryPassages({ story, heading }: { story: Story; heading: Heading }) {
  return (
    <>
      <div className={styles.columns}>
        <Passage title="The problem" text={story.problem} heading={heading} />
        <Passage title="What changed" text={story.changed} heading={heading} />
      </div>
      <StoryPicture picture={story.picture} heading={heading} />
    </>
  )
}

interface PassageProps {
  title: string
  text: string[]
  heading?: Heading
}

function Passage({ title, text, heading: Heading = 'h3' }: PassageProps) {
  return (
    <div>
      <Heading className={styles.subheading}>{title}</Heading>
      {text.map((paragraph) => (
        <p key={paragraph} className={styles.text}>
          {paragraph}
        </p>
      ))}
    </div>
  )
}

function StoryPicture({ picture, heading }: { picture: Picture; heading: Heading }) {
  if (picture.kind === 'diagram') {
    return <BeforeAfter className={styles.diagram} {...picture.diagram} />
  }

  if (picture.kind === 'blocks') {
    return (
      <div className={styles.pair}>
        {(['before', 'after'] as const).map((side) => (
          <figure key={side} className={styles.panel}>
            <figcaption>
              <span className={styles.label}>{picture[side].caption}</span>
              <span className={styles.count}>{picture[side].count}</span>
              <span className={styles.countText}>{picture[side].text}</span>
            </figcaption>
            <HomeBlocks data={side === 'before' ? 'full' : 'split'} label={picture[side].label} />
          </figure>
        ))}
      </div>
    )
  }

  if (picture.kind === 'maps') return <MapPicture picture={picture} heading={heading} />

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

interface MapPictureProps {
  picture: Extract<Picture, { kind: 'maps' }>
  heading: Heading
}

function MapPicture({ picture, heading }: MapPictureProps) {
  return (
    <div className={styles.mapPicture} data-map-picture={picture.action}>
      {picture.intro && (
        <div className={styles.pictureIntro} data-still-intro="">
          <Passage title={picture.intro.title} text={[picture.intro.text]} heading={heading} />
        </div>
      )}
      <div className={styles.pair} data-map-pair="">
        {picture.maps.map(({ caption, label, liveLabel, view, status }) => (
          <figure key={caption} className={styles.mapFigure}>
            <figcaption className={styles.label}>{caption}</figcaption>
            <div className={styles.mapFrame} data-map-frame={view.id}>
              <HomeMap view={view} label={label} liveLabel={liveLabel} />
            </div>
            {status && (
              <p className={styles.status} data-still-status="">
                {status.text}
                <span className={styles.dots} aria-hidden="true">
                  {Array.from({ length: status.requests }, (_, dot) => (
                    <span key={dot} className={styles.dot} />
                  ))}
                </span>
              </p>
            )}
          </figure>
        ))}
      </div>
      {picture.note && <p className={styles.note}>{picture.note}</p>}
      <template>
        <div className={styles.pictureIntro} data-live-intro="">
          <Passage title={picture.live.title} text={[picture.live.text]} heading={heading} />
          <div className={styles.controls}>
            {picture.action === 'move' ? (
              <Button type="button" data-move-fast="">
                {picture.live.button}
              </Button>
            ) : (
              <>
                <Button type="button" className={styles.zoom} data-zoom-in="">
                  {picture.live.zoomIn}
                </Button>
                <Button type="button" variant="outline" className={styles.zoom} data-zoom-out="">
                  {picture.live.zoomOut}
                </Button>
              </>
            )}
            <span>{picture.live.aside}</span>
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true" data-live-message="" />
        </div>
        <p className={`${styles.status} ${styles.liveStatus}`} data-live-status="">
          <span data-live-text="" />
          {picture.action === 'move' && (
            <span className={styles.dots} aria-hidden="true" data-live-dots="">
              <span className={styles.dot} data-live-dot="" />
            </span>
          )}
        </p>
        {picture.action === 'move' && (
          <span className={styles.hint} aria-hidden="true" data-live-hint="">
            {picture.live.hint}
          </span>
        )}
      </template>
    </div>
  )
}
