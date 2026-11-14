import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { StorefrontContext } from '../../context/storefrontContext.js'
import { AdminForgotPasswordPage } from '../../pages/admin/AdminPasswordPage.jsx'
import { CustomerAuthPage } from '../../pages/public/CustomerAuthPage.jsx'

globalThis.React = React
const render = (siteKey, page) => renderToStaticMarkup(
  <StorefrontContext.Provider value={{ mode: 'commerce', loading: false, turnstileSiteKey: siteKey }}>
    <MemoryRouter>{page}</MemoryRouter>
  </StorefrontContext.Provider>,
)

describe('anti-robot box on forms', () => {
  it('appears on sign-up, customer recovery and panel recovery when the store has a site key', () => {
    for (const page of [<CustomerAuthPage key="r" mode="register" />, <CustomerAuthPage key="f" mode="forgot" />, <AdminForgotPasswordPage key="a" />]) {
      expect(render('0x4AAAAAAA-site', page)).toContain('turnstile-box')
    }
  })

  it('stays out of login, and out of every form while the check is off', () => {
    expect(render('0x4AAAAAAA-site', <CustomerAuthPage mode="login" />)).not.toContain('turnstile-box')
    for (const page of [<CustomerAuthPage key="r" mode="register" />, <AdminForgotPasswordPage key="a" />]) {
      expect(render(null, page)).not.toContain('turnstile-box')
    }
  })
})
