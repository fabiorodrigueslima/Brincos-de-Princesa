import { Link } from 'react-router-dom'
import { orderChannel } from '../../config/contact.js'
import { useStorefront } from '../../context/storefrontContext.js'

// Aviso exibido enquanto a loja não vende online: as peças são uma prévia e o
// interessado é levado ao canal mais direto (WhatsApp; senão, Instagram).
export function LaunchNotice({ compact = false }) {
  const { mode, loading } = useStorefront()
  if (loading || mode === 'commerce') return null
  const channel = orderChannel()
  const action = channel
    ? <a className="button button-primary" href={channel.href} target="_blank" rel="noreferrer" aria-label={`Quero uma peça (abre o ${channel.label})`}>Quero uma peça</a>
    : <Link className="button button-primary" to="/contato">Quero uma peça</Link>

  if (compact) {
    return (
      <aside className="launch-notice-compact" aria-label="Lançamento em breve">
        <p><strong>Lançamento em breve.</strong> Gostou desta peça? Fale com a gente para encomendar.</p>
        {action}
      </aside>
    )
  }

  return (
    <aside className="launch-notice container" aria-label="Lançamento em breve">
      <div>
        <p className="eyebrow">Lançamento em breve</p>
        <h2>A coleção oficial está chegando.</h2>
        <p>
          As peças apresentadas aqui são uma prévia. Em breve lançaremos as
          biojoias da coleção com fotos oficiais. Se você se interessou por
          alguma peça, fale com a gente.
        </p>
      </div>
      {action}
    </aside>
  )
}
