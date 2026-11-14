import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { CourseCard } from './CourseCard.jsx'

globalThis.React = React
const render = (course) => renderToStaticMarkup(<MemoryRouter><CourseCard course={{ slug: 'ceramica', name: 'Cerâmica', image: null, ...course }} /></MemoryRouter>)

describe('course card', () => {
  it('shows the workload and the certificate when the course has them', () => {
    expect(render({ workload: '8 horas', certificate: true })).toContain('8 horas · Com certificado')
    expect(render({ workload: '', certificate: true })).toContain('Com certificado')
  })
  it('stays clean when neither was filled in', () => {
    expect(render({ workload: null, certificate: false })).not.toContain('course-card-facts')
  })
})
