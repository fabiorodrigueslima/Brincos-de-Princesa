import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { StorefrontContext } from './storefrontContext.js'
import { CustomerAuthProvider, useCustomerAuth } from './customerAuthContext.jsx'

vi.mock('../services/api.js', () => ({ customerLogin: vi.fn(), customerLogout: vi.fn(), customerMe: vi.fn(), customerRegister: vi.fn() }))

globalThis.React = React
function Probe() {
  const { user, loading } = useCustomerAuth()
  return <p>{loading ? 'carregando' : user ? 'logado' : 'visitante'}</p>
}
const render = (storefront) => renderToStaticMarkup(<StorefrontContext.Provider value={storefront}><CustomerAuthProvider><Probe /></CustomerAuthProvider></StorefrontContext.Provider>)

describe('customer session', () => {
  it('treats everyone as a visitor in catalog mode, without waiting for the accounts API', () => {
    expect(render({ mode: 'catalog', loading: false })).toContain('visitante')
  })

  it('waits for the store mode before deciding', () => {
    expect(render({ mode: null, loading: true })).toContain('carregando')
  })

  it('checks the customer session when the store sells online', () => {
    expect(render({ mode: 'commerce', loading: false })).toContain('carregando')
  })
})
