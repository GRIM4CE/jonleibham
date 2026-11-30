import { HomeScreen } from './components/HomeScreen'
import { WorkScreen } from './components/WorkScreen'
import { ProjectDetails } from './components/ProjectDetail'
import { CareerScreen } from './components/CareerScreen'
import { AboutScreen } from './components/AboutScreen'
import { TabBar } from './components/TabBar'
import styles from './App.module.css'

function App() {
  return (
    <div className={styles.app}>
      <main className={styles.viewport}>
        <HomeScreen />
        <WorkScreen />
        <ProjectDetails />
        <CareerScreen />
        <AboutScreen />
      </main>
      <TabBar />
    </div>
  )
}

export default App
