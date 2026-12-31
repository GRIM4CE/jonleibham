import { Icon, Tabs } from '@jonleibham/design-system'
import { WORK_FILTER_GROUP, filters, projects, utilities, type IndexItem } from '../../data/projects'
import { caseStudies } from '../../data/caseStudies'
import styles from './WorkScreen.module.css'

export function IndexRow({ project }: { project: IndexItem }) {
  return (
    <li className={styles.rowItem} data-cat={project.categories.join(' ')}>
      <a
        className={`${styles.row} ${styles[`accent-${project.accent}`]}`}
        href={project.href ?? `#p-${project.id}`}
      >
        <span className={styles.bar} aria-hidden="true" />
        <div className={styles.content}>
          <div className={styles.head}>
            <h4 className={styles.rowTitle}>{project.title}</h4>
            <span className={styles.year}>{project.year}</span>
          </div>
          <p className={styles.blurb}>{project.blurb}</p>
          <p className={styles.stackLine}>{project.stackLine.join(' · ')}</p>
          <span className={styles.stackChips}>
            {project.stackLine.map((item) => (
              <span key={item} className={styles.stackChip}>
                {item}
              </span>
            ))}
          </span>
        </div>
      </a>
    </li>
  )
}

/**
 * The five utilities, behind a collapse.
 *
 * A checkbox rather than a `<details>`, because the filters have to be able to
 * force it open — selecting "Utilities" or "AI" reveals these rows regardless
 * of the toggle, and CSS cannot reach into a `<details>` element's open state.
 *
 * The summary lines are the preview shown while it is shut, and are
 * `aria-hidden`: the same titles are in the rows below at every state, so
 * without it each utility would be announced twice.
 */
export function UtilitiesCollapse() {
  return (
    <div className={styles.collapse}>
      <input
        type="checkbox"
        id="utilities-toggle"
        className={styles.toggle}
        aria-controls="utility-rows"
      />
      <label className={styles.collapseHeader} htmlFor="utilities-toggle">
        <span className={styles.collapseLabel}>{utilities.length} more utilities</span>
        <Icon name="chevronRight" size={18} className={styles.chevron} />
      </label>

      <div className={styles.summary} aria-hidden="true">
        <span className={styles.summaryLine}>
          {utilities
            .slice(0, 3)
            .map((utility) => utility.title)
            .join(' · ')}
        </span>
        <span className={styles.summaryLine}>
          {utilities
            .slice(3)
            .map((utility) => utility.title)
            .join(' · ')}
        </span>
      </div>

      <ul className={styles.utilityRows} id="utility-rows">
        {utilities.map((utility) => (
          <IndexRow key={utility.id} project={utility} />
        ))}
      </ul>
    </div>
  )
}

export function WorkScreen() {
  const years = [...caseStudies, ...projects].map((item) => Number(item.year))
  const span = `${Math.min(...years)} to ${Math.max(...years)}`

  return (
    <section id="work" data-screen="work" className={styles.screen} aria-label="Selected work">
      <div className={styles.header}>
        <h2 className={styles.heading}>Selected work</h2>
        <p className={styles.meta}>
          {caseStudies.length} case {caseStudies.length === 1 ? 'study' : 'studies'} ·{' '}
          {projects.length} projects · {span}
        </p>
      </div>

      <div className={styles.caseStudies}>
        <h3 className={styles.groupHeading}>Case studies</h3>
        <ul className={styles.rows}>
          {caseStudies.map((study) => (
            <IndexRow key={study.id} project={study} />
          ))}
        </ul>
      </div>

      <div className={styles.filterScope}>
        <div className={styles.projectsHead}>
          <h3 className={styles.groupHeading}>Projects</h3>
          <div className={styles.filters}>
            <Tabs
              name={WORK_FILTER_GROUP}
              items={[...filters]}
              active="All"
              label="Filter projects by category"
              variant="chips"
            />
          </div>
        </div>

        <div className={styles.list}>
          <div className={styles.stickyHeads}>
            <div className={styles.columnHeads} aria-hidden="true">
              <span className={styles.columnHead}>Project</span>
              <span className={styles.columnHead}>Stack</span>
              <span className={styles.columnHead}>Year</span>
            </div>
          </div>

          <ul className={styles.rows}>
            {projects.map((project) => (
              <IndexRow key={project.id} project={project} />
            ))}
          </ul>

          <UtilitiesCollapse />
        </div>
      </div>
    </section>
  )
}
