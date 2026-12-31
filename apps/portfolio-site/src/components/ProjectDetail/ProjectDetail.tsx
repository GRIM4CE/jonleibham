import { Button, Icon, Tag, tagVariantFor } from '@jonleibham/design-system'
import { categoryLabel, projects, statusOf, utilities, type Project } from '../../data/projects'
import styles from './ProjectDetail.module.css'

interface ProjectDetailProps {
  project: Project
}

/**
 * The case for one project.
 *
 * Rendered once per item and revealed by `:target`, so each project has a real,
 * shareable URL (`/#p-recipe-book`) and the browser's back button returns to
 * the index — all without a client bundle.
 */
export function ProjectDetail({ project }: ProjectDetailProps) {
  const status = statusOf(project)

  return (
    <section
      id={`p-${project.id}`}
      className={styles.screen}
      data-detail=""
      aria-label={project.title}
    >
      <div className={styles.nav}>
        <Button as="a" href="#work" variant="icon" size="md" aria-label="Back to selected work">
          <Icon name="arrowLeft" size={18} />
        </Button>
        <Button
          as="a"
          href={`#p-${project.id}`}
          variant="icon"
          size="md"
          aria-label={`Link to ${project.title}`}
        >
          <Icon name="share" size={17} />
        </Button>
      </div>

      <div className={styles.head}>
        <span className={styles.category}>{categoryLabel(project)}</span>
        <h1 className={styles.title}>{project.title}</h1>
        <p className={styles.standfirst}>{project.standfirst}</p>
      </div>

      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt className={styles.factLabel}>Role</dt>
          <dd className={styles.factValue}>{project.role}</dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.factLabel}>Shipped</dt>
          <dd className={styles.factValue}>{project.shipped}</dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.factLabel}>Status</dt>
          <dd className={`${styles.factValue} ${status.live ? styles.live : ''}`}>
            {status.label}
          </dd>
        </div>
      </dl>

      <div className={styles.body}>
        <h2 className={styles.bodyLabel}>What I built</h2>
        <p className={styles.bodyText}>{project.body}</p>
        <ul className={styles.chips} aria-label="Tech stack">
          {project.stack.map((tech) => (
            <li key={tech}>
              <Tag variant={tagVariantFor(tech)} size="sm">
                {tech}
              </Tag>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.actions}>
        {project.links.live && (
          <Button as="a" href={project.links.live} size="lg" block target="_blank" rel="noopener noreferrer">
            Live site
            <span className="sr-only"> for {project.title} (opens in a new tab)</span>
          </Button>
        )}
        {project.links.source && (
          <Button
            as="a"
            href={project.links.source}
            variant="outline"
            size="lg"
            block
            target="_blank"
            rel="noopener noreferrer"
          >
            Source
            <span className="sr-only"> for {project.title} (opens in a new tab)</span>
          </Button>
        )}
        {!project.links.live && !project.links.source && (
          <p className={styles.privateNote}>Private build. Happy to walk through it.</p>
        )}
      </div>
    </section>
  )
}

export function ProjectDetails() {
  return (
    <>
      {[...projects, ...utilities].map((project) => (
        <ProjectDetail key={project.id} project={project} />
      ))}
    </>
  )
}
