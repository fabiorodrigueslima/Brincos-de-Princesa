import { PageHero } from '../../components/common/PageHero.jsx'
import { PageMeta } from '../../components/common/PageMeta.jsx'
import { contactChannels, orderChannel } from '../../config/contact.js'

export function ContactPage() {
  const channels = contactChannels()
  if (!channels.length) {
    return (
      <>
        <PageMeta title="Contato" description="Informações de atendimento da Brinco de Princesa." />
        <PageHero eyebrow="Contato" title="Vamos conversar com calma." text="Os canais oficiais de atendimento serão publicados aqui após a confirmação da marca." />
        <section className="contact-grid container">
          <article><span>01</span><h2>Atendimento</h2><p>O e-mail, telefone e horário de atendimento ainda não foram fornecidos. Preferimos não inventar dados de contato.</p></article>
          <article><span>02</span><h2>Personalizados</h2><p>O formulário de encomendas será ativado somente quando houver um canal capaz de receber e proteger seus dados corretamente.</p></article>
          <article><span>03</span><h2>Redes sociais</h2><p>Os perfis oficiais serão adicionados após confirmação dos endereços corretos.</p></article>
        </section>
        <section className="contact-note container narrow"><p className="eyebrow">Transparência</p><h2>Por que ainda não há formulário?</h2><p>Um formulário real precisa de destino, proteção contra abuso, política de retenção e resposta operacional. Até esses pontos estarem definidos, esta página não coleta nenhum dado pessoal.</p></section>
      </>
    )
  }
  return (
    <>
      <PageMeta title="Contato" description="Fale com a Brinco de Princesa para encomendar uma peça ou tirar dúvidas." />
      <PageHero eyebrow="Contato" title="Vamos conversar com calma." text="Quer encomendar uma peça, saber sobre personalizados ou tirar uma dúvida? Escolha o canal que preferir." />
      <section className="contact-grid container">
        {channels.map((channel, index) => (
          <article key={channel.key}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h2>{channel.label}</h2>
            <p>{channel.hint}</p>
            <p><a className="text-link" href={channel.href} {...(channel.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{channel.text}</a></p>
          </article>
        ))}
      </section>
      <section className="contact-note container narrow"><p className="eyebrow">Lançamento em breve</p><h2>A coleção oficial está chegando.</h2><p>As peças do site são uma prévia. Se você se interessou por alguma, envie o nome dela por mensagem{orderChannel()?.key === 'instagram' ? ' direta no Instagram' : ' pelo canal de sua preferência'} e combinamos os detalhes.</p></section>
    </>
  )
}
