import { describe, expect, it } from 'vitest'
import { contact, contactChannels, formatWhatsapp, orderChannel, store } from './contact.js'

describe('contact channels', () => {
  it('shows nothing until real data is configured', () => {
    expect(contactChannels({})).toEqual([])
    expect(orderChannel({})).toBeNull()
  })

  it('builds links for every confirmed channel, in a fixed order', () => {
    const channels = contactChannels({
      whatsapp: '5561999998888',
      instagram: 'https://www.instagram.com/marca_teste/',
      tiktok: 'https://www.tiktok.com/@marca.teste',
      facebook: 'https://www.facebook.com/share/AbC123/',
      youtube: 'https://www.youtube.com/@marca.teste',
      email: 'loja@example.com',
    })
    expect(channels.map((channel) => channel.key)).toEqual(['whatsapp', 'instagram', 'tiktok', 'facebook', 'youtube', 'email'])
    expect(channels[0].href).toMatch(/^https:\/\/wa\.me\/5561999998888\?text=/)
    expect(channels[0].text).toBe('(61) 99999-8888')
    expect(channels[1].text).toBe('@marca_teste')
    expect(channels[2].text).toBe('@marca.teste')
    expect(channels[4].text).toBe('@marca.teste')
    expect(channels[5].href).toBe('mailto:loja@example.com')
  })

  it('sends orders to WhatsApp first and to Instagram when there is no WhatsApp', () => {
    expect(orderChannel({ whatsapp: '5561999998888', instagram: 'https://www.instagram.com/x/' }).key).toBe('whatsapp')
    expect(orderChannel({ instagram: 'https://www.instagram.com/x/' }).key).toBe('instagram')
  })

  it('ignores malformed values and tracking links instead of publishing a broken link', () => {
    expect(contactChannels({
      whatsapp: '(61) 9999-8888',
      instagram: 'https://www.instagram.com/x?igsh=abc',
      tiktok: 'tiktok.com/@x',
      youtube: 'https://youtube.com/@x?si=abc',
      email: 'sem-arroba',
    })).toEqual([])
    expect(formatWhatsapp('14155550100')).toBe('+14155550100')
  })

  it('publishes every configured brand channel', () => {
    expect(contactChannels(contact).map((channel) => channel.key)).toEqual(['whatsapp', 'instagram', 'tiktok', 'facebook', 'youtube', 'email'])
    expect(orderChannel(contact).key).toBe('whatsapp')
  })

  it('identifies the seller as required for online stores', () => {
    expect(store.legalName).toBe('Lucineide Martins de Sa')
    expect(store.cnpj).toMatch(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/)
  })
})
