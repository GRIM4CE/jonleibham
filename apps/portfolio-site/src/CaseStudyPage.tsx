import { CaseStudyScreen } from './components/CaseStudyScreen'
import { TabBar } from './components/TabBar'
import type { CaseStudy } from './data/caseStudies'
import styles from './App.module.css'

export function CaseStudyPage({ study }: { study: CaseStudy }) {
  return (
    <div className={styles.app} data-standalone="">
      <main className={styles.viewport}>
        <CaseStudyScreen study={study} />
      </main>
      <TabBar current="work" base="/" />
    </div>
  )
}
