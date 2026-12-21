import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { basics, problems, RESUME_PATH, SITE_URL, unknownFields, type Resume } from './build.ts'

const publicDir = path.resolve(import.meta.dirname, '../../public')
const resume: Resume = JSON.parse(readFileSync(path.join(publicDir, 'data/resume.json'), 'utf8'))
const html = readFileSync(path.resolve(publicDir, '../index.html'), 'utf8')
const address = new URL(RESUME_PATH, SITE_URL).href

describe('the published resume.json', () => {
  it('holds only the fixed list of fields', () => {
    expect(unknownFields(resume)).toEqual([])
  })

  it('passes the publish checks', () => {
    expect(problems(resume, new Date().getFullYear())).toEqual([])
  })

  it('matches what the site shows about the owner, with no phone', () => {
    expect(resume.basics).toEqual(basics())
    expect(JSON.stringify(resume.basics)).not.toMatch(/phone/i)
  })

  it('is a released version', () => {
    expect(resume.meta.version).toMatch(/^[1-9]\d*\.\d+\.\d+$/)
    expect(resume.meta.canonical).toBe(address)
  })
})

describe('pointers to resume.json', () => {
  it('are in the page head, the structured data, llms.txt and the sitemap', () => {
    expect(html).toContain(`<link rel="alternate" type="application/json" href="${RESUME_PATH}"`)
    expect(html).toContain(`"url": "${address}"`)
    expect(readFileSync(path.join(publicDir, 'llms.txt'), 'utf8')).toContain(`(${address})`)
    expect(readFileSync(path.join(publicDir, 'sitemap.xml'), 'utf8')).toContain(`<loc>${address}</loc>`)
  })
})
