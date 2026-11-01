import { contactChannels } from '../../config/contact.js'
import { WhatsAppIcon } from './Icons.jsx'

// Botão fixo no canto inferior direito; só aparece quando há WhatsApp configurado.
export function WhatsAppButton() {
  const whatsapp = contactChannels().find((channel) => channel.key === 'whatsapp')
  if (!whatsapp) return null
  return (
    <a className="whatsapp-float" href={whatsapp.href} target="_blank" rel="noreferrer" aria-label="Conversar no WhatsApp" title="Conversar no WhatsApp">
      <WhatsAppIcon />
    </a>
  )
}
