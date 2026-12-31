import diagram from '../diagram.module.css'
import styles from './FlowDiagram.module.css'

export interface FlowWork {
  title: string
  text: string
  href: string
}

export interface FlowDiagramProps {
  title: string
  steps: string[]
  hiddenWork: FlowWork & { throughStep: number }
  visibleWork?: FlowWork & { step: number }
  label?: string
  className?: string
}

export function FlowDiagram({
  title,
  steps,
  hiddenWork,
  visibleWork,
  label = 'Parts of this case study',
  className = '',
}: FlowDiagramProps) {
  const count = steps.length
  const { throughStep } = hiddenWork
  assertWithin('steps.length', count, 3, 5)
  assertWithin('hiddenWork.throughStep', throughStep, 2, count)
  if (visibleWork) {
    assertWithin('visibleWork.step', visibleWork.step, 1, Math.min(throughStep, count - 1))
  }

  const root = [
    styles.flow,
    styles[`steps-${count}`],
    styles[`through-${throughStep}`],
    throughStep === count && styles.boxesAll,
    !visibleWork && styles.boxLast,
    className,
  ]

  return (
    <nav className={root.filter(Boolean).join(' ')} aria-label={label}>
      <p className={styles.title}>{title}</p>
      <div className={styles.grid}>
        <div className={styles.behind}>
          <p className={diagram.label}>
            Behind the scenes
            <span className={styles.srOnly}>, steps 1 to {throughStep}</span>
          </p>
          <Work work={hiddenWork} />
        </div>
        <ol className={styles.steps}>
          {steps.map((step, index) => {
            const work = visibleWork?.step === index + 1 ? visibleWork : undefined
            const item = [
              styles.item,
              index === throughStep && styles.crossing,
              work && styles.hit,
              work && styles[`at-${index + 1}`],
            ]
            return (
              <li key={step} className={item.filter(Boolean).join(' ')}>
                <span className={`${diagram.node} ${styles.step}`}>{step}</span>
                {work && (
                  <div className={styles.onScreen}>
                    <p className={`${diagram.label} ${styles.onScreenLabel}`}>On screen</p>
                    <Work work={work} />
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </nav>
  )
}

function Work({ work }: { work: FlowWork }) {
  return (
    <>
      <a className={styles.link} href={work.href}>
        {work.title}
        <svg className={styles.go} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 2.5v10.5M3.5 8.5 8 13l4.5-4.5" />
        </svg>
      </a>
      <p className={styles.text}>{work.text}</p>
    </>
  )
}

function assertWithin(name: string, value: number, min: number, max: number) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(
      `FlowDiagram: ${name} must be a whole number from ${min} to ${max}, got ${value}`,
    )
  }
}
