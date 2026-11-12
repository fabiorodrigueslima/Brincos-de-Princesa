// Canais oficiais de atendimento. Preencha somente com dados confirmados pela marca;
// canais vazios não aparecem no site. Use os endereços sem parâmetros de rastreio (?igsh=, ?si=...).
export const contact = {
  // Somente números, com DDI e DDD. Ex.: '5561999999999'
  whatsapp: '5561999353291',
  instagram: 'https://www.instagram.com/brinco_de_princesa__/',
  tiktok: 'https://www.tiktok.com/@brinco.de.princes',
  facebook: 'https://www.facebook.com/share/1ETwNcWhKS/',
  youtube: 'https://www.youtube.com/@neida.botanica',
  email: 'neidemcoelho978@gmail.com',
}

// Identificação de quem vende, exigida para lojas online (Decreto 7.962/2013).
// Aparece no rodapé e nas páginas de Privacidade, Termos e Trocas.
export const store = {
  brand: 'Brinco de Princesa',
  legalName: 'Lucineide Martins de Sa',
  cnpj: '60.041.861/0001-40',
  city: 'Brasília – DF',
  // Endereço físico completo (rua, número, bairro, CEP), exigido pelo Decreto 7.962/2013
  // antes de vender pelo site. Pode ser um endereço comercial ou caixa postal.
  // Vazio: o site mostra só a cidade.
  address: '',
}

// Linha de identificação usada no rodapé e nas páginas legais.
export const sellerLocation = (source = store) => source.address?.trim() || source.city

const whatsappMessage = 'Olá! Vi as peças no site da Brinco de Princesa e gostaria de saber mais.'

export function formatWhatsapp(digits) {
  const match = digits.match(/^55(\d{2})(\d{4,5})(\d{4})$/)
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : `+${digits}`
}

const lastSegment = (url) => url.replace(/\/$/, '').split('/').pop()

export function contactChannels(source = contact) {
  const channels = []
  if (/^\d{10,15}$/.test(source.whatsapp ?? '')) {
    channels.push({ key: 'whatsapp', label: 'WhatsApp', text: formatWhatsapp(source.whatsapp), hint: 'Conversa direta para encomendas e dúvidas.', href: `https://wa.me/${source.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`, external: true })
  }
  if (/^https:\/\/(www\.)?instagram\.com\/[\w.]+\/?$/.test(source.instagram ?? '')) {
    channels.push({ key: 'instagram', label: 'Instagram', text: `@${lastSegment(source.instagram)}`, hint: 'Novas peças, bastidores e mensagens diretas (Direct).', href: source.instagram, external: true })
  }
  if (/^https:\/\/(www\.)?tiktok\.com\/@[\w.]+\/?$/.test(source.tiktok ?? '')) {
    channels.push({ key: 'tiktok', label: 'TikTok', text: lastSegment(source.tiktok), hint: 'Vídeos do processo artesanal.', href: source.tiktok, external: true })
  }
  if (/^https:\/\/(www\.)?facebook\.com\/[\w./-]+$/.test(source.facebook ?? '')) {
    channels.push({ key: 'facebook', label: 'Facebook', text: 'Brinco de Princesa', hint: 'Novidades e mensagens pelo Messenger.', href: source.facebook, external: true })
  }
  if (/^https:\/\/(www\.)?youtube\.com\/@[\w.]+\/?$/.test(source.youtube ?? '')) {
    channels.push({ key: 'youtube', label: 'YouTube', text: lastSegment(source.youtube), hint: 'Vídeos e conteúdos da marca.', href: source.youtube, external: true })
  }
  if (/^\S+@\S+\.\S+$/.test(source.email ?? '')) {
    channels.push({ key: 'email', label: 'E-mail', text: source.email, hint: 'Para pedidos e parcerias.', href: `mailto:${source.email}`, external: false })
  }
  return channels
}

// Canal usado pelo botão "Quero uma peça": o mais direto disponível.
export function orderChannel(source = contact) {
  const channels = contactChannels(source)
  return channels.find((channel) => channel.key === 'whatsapp') ?? channels.find((channel) => channel.key === 'instagram') ?? null
}
