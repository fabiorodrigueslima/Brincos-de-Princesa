import { env } from '../config/env.js'

// What still blocks online sales, in plain words for the panel. The checkout switch can only
// be turned on when this list is empty, so a half-configured store never takes orders.
export function salesReadiness(config = env) {
  const missing = []
  if (config.SITE_MODE === 'catalog') missing.push('O site está em modo catálogo (SITE_MODE=catalog na Vercel).')
  if (config.PAYMENT_PROVIDER === 'disabled') missing.push('Pagamento: Mercado Pago não configurado.')
  if (config.SHIPPING_PROVIDER === 'disabled') missing.push('Frete não configurado.')
  if (config.EMAIL_PROVIDER === 'disabled') missing.push('Envio de e-mails não configurado.')
  return { ready: missing.length === 0, missing }
}
