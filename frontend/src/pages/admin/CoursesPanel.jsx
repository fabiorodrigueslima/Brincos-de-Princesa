import { useEffect, useState } from 'react'
import { AdminImageUpload } from '../../components/commerce/AdminImageUpload.jsx'
import { getAdminResource, mutateAdminResource } from '../../services/api.js'
import { slugify } from './adminFormat.js'

const courseStatusLabel = { DRAFT: 'Rascunho', PUBLISHED: 'Publicado', ARCHIVED: 'Arquivado' }
const empty = { nome: '', slug: '', resumo: '', descricao: '', carga_horaria: '', certificado: false, destaque: false, status: 'DRAFT' }

// What the API expects, built from a course row plus the changes of the moment.
const courseBody = (course, changes = {}) => ({
  name: course.nome.trim(),
  slug: course.slug,
  summary: course.resumo ?? '',
  description: course.descricao ?? '',
  workload: course.carga_horaria ?? '',
  certificate: Boolean(course.certificado),
  featured: Boolean(course.destaque),
  status: course.status,
  ...changes,
})

function CourseForm({ course, csrfToken, onSaved, canEdit }) {
  const isNew = !course
  const [form, setForm] = useState(() => ({ ...empty, ...course, slugEdited: !isNew }))
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (field) => (event) => setForm({ ...form, [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value })
  const setName = (event) => setForm({ ...form, nome: event.target.value, slug: form.slugEdited ? form.slug : slugify(event.target.value) })
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      const { data } = await mutateAdminResource(isNew ? 'courses' : `courses/${course.id}`, isNew ? 'POST' : 'PUT', courseBody(form), csrfToken)
      setMessage(isNew ? 'Curso criado.' : 'Dados salvos.')
      onSaved(data.id)
    } catch (error) { setMessage(error.message) } finally { setBusy(false) }
  }
  return <form className="checkout-form" onSubmit={submit}>
    <fieldset disabled={!canEdit}><legend>{isNew ? 'Novo curso' : 'Dados do curso'}</legend>
      <label>Nome do curso<input value={form.nome} onChange={setName} minLength="2" maxLength="160" required placeholder="Ex.: Biojoias em cerâmica para iniciantes" /></label>
      <label>Endereço no site<input value={form.slug} onChange={(event) => setForm({ ...form, slug: slugify(event.target.value), slugEdited: true })} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength="180" required /><small>Aparece no link: brincosdeprincesa.com.br/cursos/{form.slug || '…'}</small></label>
      <label>Carga horária<input value={form.carga_horaria} onChange={set('carga_horaria')} maxLength="60" placeholder="Ex.: 8 horas · 2 encontros de 4 horas" /></label>
      <label>Resumo (aparece na lista de cursos)<input value={form.resumo} onChange={set('resumo')} maxLength="300" placeholder="Uma frase sobre o curso" /></label>
      <label>Descrição<textarea value={form.descricao} onChange={set('descricao')} maxLength="10000" rows="6" placeholder="O que a aluna aprende, materiais inclusos, para quem é o curso…" /></label>
      <label className="admin-check"><input type="checkbox" checked={form.certificado} onChange={set('certificado')} /><span><strong>Oferece certificado</strong><small>No site aparece “Certificado disponível mediante solicitação”. Você envia o certificado quando a aluna pedir.</small></span></label>
      <label className="admin-check"><input type="checkbox" checked={form.destaque} onChange={set('destaque')} /><span><strong>Destaque</strong><small>Aparece primeiro na página de cursos.</small></span></label>
    </fieldset>
    {canEdit && <button className="button button-primary" disabled={busy}>{busy ? 'Salvando…' : isNew ? 'Criar e continuar' : 'Salvar dados'}</button>}
    {isNew && <p className="admin-note">O curso é criado como rascunho (fora do site). Na tela seguinte você envia a foto e publica.</p>}
    <p role="status">{message}</p>
  </form>
}

function CourseEditor({ course, csrfToken, canEdit, onClose, onChanged }) {
  const [message, setMessage] = useState('')
  const changeStatus = async (status) => {
    setMessage('')
    if (status === 'ARCHIVED' && !window.confirm('Arquivar este curso? Ele sai do site, mas continua guardado no painel.')) return
    try {
      await mutateAdminResource(`courses/${course.id}`, 'PUT', courseBody(course, { status }), csrfToken)
      setMessage(status === 'PUBLISHED' ? 'Curso publicado! Ele já aparece no site.' : 'Situação atualizada.')
      onChanged()
    } catch (error) { setMessage(error.message) }
  }
  return <div className="admin-editor">
    <button type="button" className="admin-back" onClick={onClose}>← Voltar para a lista</button>
    <section className="admin-panel-section admin-status-bar">
      <div><span className={`admin-status admin-status-${course.status === 'PUBLISHED' ? 'active' : course.status.toLowerCase()}`}>{courseStatusLabel[course.status] ?? course.status}</span><h2>{course.nome}</h2>
        {course.status === 'PUBLISHED' && <a className="text-link" href={`/cursos/${course.slug}`} target="_blank" rel="noreferrer">Ver no site</a>}</div>
      {canEdit && <div className="admin-status-actions">
        {course.status !== 'PUBLISHED' && <button type="button" className="button button-primary" onClick={() => changeStatus('PUBLISHED')}>Publicar no site</button>}
        {course.status === 'PUBLISHED' && <button type="button" className="button button-ghost" onClick={() => changeStatus('DRAFT')}>Tirar do site (voltar para rascunho)</button>}
        {course.status !== 'ARCHIVED' && <button type="button" className="admin-danger" onClick={() => changeStatus('ARCHIVED')}>Arquivar</button>}
      </div>}
      <p role="status" className="admin-status-message">{message}</p>
    </section>
    <section className="admin-panel-section">
      <h2>Foto do curso</h2>
      {course.imagem_url
        ? <ul className="admin-images"><li><img src={course.imagem_url} alt={course.imagem_alt || course.nome} loading="lazy" /><p>{course.imagem_alt}</p></li></ul>
        : <p className="admin-note">Este curso ainda não tem foto. No site aparece “Imagem em preparação”.</p>}
      {canEdit && <AdminImageUpload courseId={course.id} csrfToken={csrfToken} onUploaded={onChanged} defaultAlt={course.nome} buttonLabel={course.imagem_url ? 'Trocar foto' : 'Enviar foto'} />}
    </section>
    <CourseForm key={course.atualizado_em} course={course} csrfToken={csrfToken} canEdit={canEdit} onSaved={onChanged} />
  </div>
}

// "Cursos": the store owner registers her courses (name, workload, photo, description and
// whether a certificate is offered) and publishes them on the site.
export function CoursesPanel({ csrfToken, canEdit }) {
  const [state, setState] = useState({ rows: null, error: '' })
  const [revision, setRevision] = useState(0)
  const [editing, setEditing] = useState(null)
  const reload = () => setRevision((value) => value + 1)
  useEffect(() => {
    const controller = new AbortController()
    getAdminResource('courses', {}, controller.signal)
      .then(({ data }) => setState({ rows: data, error: '' }))
      .catch((error) => { if (error.name !== 'AbortError') setState({ rows: null, error: error.message }) })
    return () => controller.abort()
  }, [revision])
  if (state.error) return <div className="admin-state" role="alert">{state.error}</div>
  if (!state.rows) return <div className="admin-state" role="status">Carregando…</div>
  const current = editing && state.rows.find((row) => String(row.id) === editing)
  if (current) return <CourseEditor course={current} csrfToken={csrfToken} canEdit={canEdit} onClose={() => setEditing(null)} onChanged={reload} />
  return <>
    {canEdit && <details className="admin-create" open={!state.rows.length}><summary>Cadastrar novo curso</summary>
      <CourseForm csrfToken={csrfToken} canEdit onSaved={(id) => { reload(); setEditing(String(id)) }} />
    </details>}
    {!state.rows.length
      ? <div className="admin-state">Nenhum curso cadastrado ainda.</div>
      : <div className="admin-cards">{state.rows.map((row) => <article key={row.id}>
        {row.imagem_url && <img className="admin-card-thumb" src={row.imagem_url} alt="" loading="lazy" />}
        <span className={`admin-status admin-status-${row.status === 'PUBLISHED' ? 'active' : row.status.toLowerCase()}`}>{courseStatusLabel[row.status] ?? row.status}</span>
        <h2>{row.nome}</h2>
        <p>{row.carga_horaria || 'Carga horária não informada'}{row.certificado ? ' · Com certificado' : ''}</p>
        <button type="button" className="button button-primary admin-edit" onClick={() => setEditing(String(row.id))}>{canEdit ? 'Editar, foto e publicar' : 'Ver detalhes'}</button>
      </article>)}</div>}
  </>
}
