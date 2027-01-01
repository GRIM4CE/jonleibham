import { createElement, type ReactElement } from 'react'
import App from './App'
import { CaseStudyPage } from './CaseStudyPage'
import { caseStudies } from './data/caseStudies'
import type { PageHead } from './pageHead'

export interface Page {
  path: string
  element: ReactElement
  head?: PageHead
  script?: string
}

const scripts: Record<string, string | undefined> = {
  '/work/map-search/': 'mapSearch',
}

export const pages: Page[] = [
  { path: '/', element: createElement(App) },
  ...caseStudies.map((study) => ({
    path: study.href,
    element: createElement(CaseStudyPage, { study }),
    script: scripts[study.href],
    head: {
      path: study.href,
      title: `${study.title} | Jon Leibham`,
      description: study.intro[0],
    },
  })),
]
