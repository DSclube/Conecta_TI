import { $, esc, paras, foto, dm, longDate, richText, img } from './util.js'
import { initTechCarousel } from './carousel.js'
import { secaoEspecial, initEspecial } from './especial.js'
import { VAGAS, MENSAGEM_PADRAO } from './melhores.js'

const TC_SETA_ESQ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
const TC_SETA_DIR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'

const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const metricId = (e, article) => `${e.id}:${slug(article.titulo)}`
const articleStats = (e, article, metrics = {}, liked = []) => {
  const id = metricId(e, article), stat = metrics[id] || { likes: 0, views: 0 }, on = liked.includes(id)
  return `<div class="article-stats"><button class="news-like${on ? ' on' : ''}" type="button" data-action="like-news" data-id="${esc(id)}" aria-pressed="${on}" aria-label="Curtir ${esc(article.titulo)}"><span aria-hidden="true">♥</span><span data-likes-for="${esc(id)}">${stat.likes || 0}</span></button><span class="news-views" aria-label="${stat.views || 0} visualizações"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg><span data-views-for="${esc(id)}">${stat.views || 0}</span></span></div>`
}

const linkMais = (e, artigo) => {
  const external = /^https?:\/\//i.test(artigo.link || '')
  const href = external ? artigo.link : `?edicao=${encodeURIComponent(e.id)}&noticia=${encodeURIComponent(slug(artigo.titulo))}`
  return `<a class="ler-mais" href="${esc(href)}" target="_blank" rel="noopener noreferrer">Ler mais <span aria-hidden="true">↗</span></a>`
}

// Seção "Os Melhores do Ano": só é montada quando a edição a ativa no painel
function melhoresDoAno(e, cfg) {
  const ano = String(e.publicada_em || '').slice(0, 4) || new Date().getFullYear()
  const mensagem = cfg?.mensagem ?? MENSAGEM_PADRAO
  const cards = VAGAS.map((vaga, i) => {
    const a = cfg?.alunos?.[i] || {}
    const nome = a.nome || 'Nome do aluno'
    const retrato = img(a.imagem, '', `Foto de ${nome}`) || '<span class="mda-sem-foto" role="img" aria-label="Foto ainda não enviada"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.5"/><path d="M3 23c0-5.500 4-8.500 9-8.500s9 3 9 8.500z"/></svg></span>'
    const info = [a.turma && `Turma ${a.turma}`, a.curso || 'Curso do aluno'].filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join('')
    return `<li class="mda-card${i === 4 ? ' mda-comp' : ''}"><p class="mda-selo">${esc(vaga.selo)}</p><div class="mda-foto">${retrato}</div><h3>${esc(nome)}</h3><p class="mda-info">${info}</p>
      <p class="mda-frase">${a.frase ? `“${richText(a.frase)}”` : 'Frase de destaque'}</p>
      <div class="mda-historia"><p>${a.trajetoria ? esc(a.trajetoria.replace(/[*>#]/g, '')) : 'Em breve, a trajetória até o curso técnico.'}</p>${a.trajetoria ? `<button type="button" data-aluno="${i}" aria-haspopup="dialog">Ler mais<span class="sr-only"> sobre ${esc(nome)}</span></button>` : ''}</div>
      ${a.trajetoria ? `<dialog class="mda-dialog" aria-label="Trajetória de ${esc(nome)}"><form method="dialog"><button aria-label="Fechar">×</button></form><h3>${esc(nome)}</h3><p class="mda-info">${info}</p>${paras(a.trajetoria)}</dialog>` : ''}</li>`
  }).join('')
  return `<section id="melhores-do-ano" class="sec melhores" aria-labelledby="melhores-titulo"><div class="mda"><header class="mda-topo"><img src="/melhores/trofeu.webp" alt="" width="520" height="440"><div><h2 id="melhores-titulo">Melhores do Ano</h2><p>Talento, dedicação e grandes conquistas que inspiraram ${esc(ano)}!</p></div></header>${mensagem ? `<p class="mda-mensagem">${esc(mensagem)}</p>` : ''}<ul class="mda-cards">${cards}</ul></div></section>`
}

function initMelhores(raiz) {
  raiz.querySelectorAll('.mda-card').forEach((card) => {
    const botao = card.querySelector('[data-aluno]'), caixa = card.querySelector('dialog')
    if (!botao) return
    botao.onclick = () => caixa.showModal()
    caixa.onclick = (ev) => { if (ev.target === caixa) caixa.close() }
  })
}

function initDatas(raiz) {
  raiz.querySelectorAll('.dt-item').forEach((item) => {
    const caixa = item.querySelector('dialog')
    item.querySelector('button.dt').onclick = () => caixa.showModal()
    caixa.onclick = (ev) => { if (ev.target === caixa) caixa.close() }
  })
}

export function renderEdition(e, metrics = {}, liked = [], yearMessages = []) {
  const c = Array.isArray(e.conteudo) ? {} : e.conteudo || {}
  const p = c.principal?.titulo ? c.principal : null
  const sec = c.secundarias || [], ev = c.eventos || [], te = c.tecnologia || []
  const da = c.datas || [], ex = (c.extras || []).filter((item) => !/sugest[aã]o de pauta/i.test(item.secao || ''))
  const especial = c.especial_fim_de_ano || {}
  const melhoresAtivo = c.melhores_do_ano?.ativo === 'sim'
  // Ativo quando marcado no painel; edições antigas sem a opção mantêm o comportamento anterior (só a nº 1)
  const especialFimDeAno = especial.ativo === 'sim' || (especial.ativo === undefined && Number(e.numero) === 1)

  // Cabeçalho
  $('masthead').innerHTML = `
    
    <div class="selo"><span class="l a">Nossa</span><span class="l b">história</span><span class="l c">TRANSFORMA</span><span class="l d">muitas</span><span class="l e">histórias</span><i class="dots"><u></u><u></u></i></div>
    <div class="tit"><h1><i>NEWSLETTER</i>CONNECTA <span class="ti">TI<img class="gorro" src="/natal/gorro.webp" alt="" width="420" height="310" decoding="async" aria-hidden="true"></span></h1>
      <div class="sub"><u></u><u></u><hr><span>JORNAL DOS CURSOS DE TI DO CIMATEC</span></div></div>
    <div class="num"><small>${esc(longDate(e.publicada_em))}</small><small>Ano ${esc(e.ano || 1)} · Publicação quinzenal</small><strong>Nº ${String(e.numero).padStart(2, '0')}</strong></div>`

  // Faixa giratória fixa com os cursos, sem títulos de notícias.
  const courses = [
    'Desenvolvimento de Sistemas',
    'Redes de Computadores',
    'Informática para Internet',
    'Ford Enter',
    'Pós Técnico em Desenv. de Apli. para IA',
    'Pós Técnico em Cibersegurança'
  ]
  const strip = courses.map((course) => `<span>${esc(course)}</span>`).join('')
  $('ticker').innerHTML = `<div class="run">${strip}<span class="dup" aria-hidden="true">${strip}</span></div>`

  // Bloco principal: o número de colunas depende do que foi preenchido
  const left = sec.length === 1 ? `<div class="col">${sec.map((s) => `<article class="mini"><h3>${esc(s.titulo)}</h3>${foto(s.imagem, '', s.legenda, s.descricao_imagem || s.legenda || s.titulo)}${paras(s.texto)}${linkMais(e, s)}${articleStats(e, s, metrics, liked)}</article>`).join('')}</div>` : ''
  const center = p ? `<article class="main"><span class="rot">Destaque</span>${foto(p.imagem, 'big', p.legenda, p.descricao_imagem || p.legenda || p.titulo)}<h2>${esc(p.titulo)}</h2>${p.resumo ? `<p class="lead">${esc(p.resumo)}</p>` : ''}${paras(p.texto)}${linkMais(e, p)}${articleStats(e, p, metrics, liked)}</article>` : ''
  const right = ev.length ? `<aside class="col"><div class="evt"><h3>Próximos eventos</h3><ul>${ev.map((v) => { const [d, m] = dm(v.data); return `<li><time><b>${d}</b>${m}</time><div><strong>${esc(v.titulo)}</strong><small>${richText(v.local || '')}</small></div></li>` }).join('')}</ul></div></aside>` : ''
  const cols = [[left, '.85fr'], [center, '1.8fr'], [right, '.9fr']].filter((x) => x[0])
  const top = cols.length ? `<section id="destaque" class="top3" style="--cols:${cols.map((x) => x[1]).join(' ')}">${cols.map((x) => x[0]).join('')}</section>` : ''

  const otherNews = sec.length > 1 ? `<section id="noticias" class="sec"><h2 class="sh">Outras notícias</h2><div class="cards">${sec.map((s) => `<article class="card">${foto(s.imagem, '', s.legenda, s.descricao_imagem || s.legenda || s.titulo)}<h3>${esc(s.titulo)}</h3>${paras(s.texto)}${linkMais(e, s)}${articleStats(e, s, metrics, liked)}</article>`).join('')}</div></section>` : ''
  const tech = te.length ? `<section id="tecnologia" class="sec tc"><div class="tc-head"><h2 class="sh">Tecnologia</h2>${te.length > 1 ? `<div class="tc-ctrl"><button class="tc-btn" type="button" data-tc="prev" aria-label="Notícias anteriores">${TC_SETA_ESQ}</button><button class="tc-btn" type="button" data-tc="next" aria-label="Próximas notícias">${TC_SETA_DIR}</button></div>` : ''}</div><div class="tc-track" role="region" aria-roledescription="carrossel" aria-label="Notícias de tecnologia">${te.map((t, i) => `<article class="card tc-item" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${te.length}">${foto(t.imagem, '', t.legenda, t.descricao_imagem || t.legenda || t.titulo)}<h3>${esc(t.titulo)}</h3><div class="tc-more">${paras(t.texto)}${linkMais(e, t)}${articleStats(e, t, metrics, liked)}</div></article>`).join('')}</div></section>` : ''
  const dates = da.length ? `<section id="datas" class="sec datas"><h2 class="sh">Datas importantes no mundo de tecnologia</h2><div class="cal">${da.map((d, i) => {
    const [x, m] = dm(d.data)
    const miolo = `<time><b>${x}</b>${m}</time><span class="dt-title">${esc(d.titulo)}${d.contexto ? '<span class="dt-mais">Saiba mais</span>' : ''}</span>`
    if (!d.contexto) return `<div class="dt c${i % 5}">${miolo}</div>`
    return `<div class="dt-item"><button type="button" class="dt c${i % 5}" aria-haspopup="dialog">${miolo}</button><dialog class="mda-dialog" aria-label="${esc(d.titulo)}"><form method="dialog"><button aria-label="Fechar">×</button></form><p class="mda-info">${x} ${m}</p><h3>${esc(d.titulo)}</h3>${paras(d.contexto)}</dialog></div>`
  }).join('')}</div></section>` : ''
  const extras = ex.map((x) => `<section id="${slug(x.secao || x.titulo)}" class="sec"><h2 class="sh">${esc(x.secao || x.titulo)}</h2><article class="extra comimg">${foto(x.imagem, '', x.legenda, x.descricao_imagem || x.legenda || x.titulo)}<div><h3>${esc(x.titulo)}</h3>${paras(x.texto)}${linkMais(e, x)}${articleStats(e, x, metrics, liked)}</div></article></section>`).join('')
  const approvedMessages = (yearMessages || []).filter((item) => item?.aprovada && item?.professor && item?.mensagem)
  const special = especialFimDeAno ? secaoEspecial(especial, approvedMessages) : ''
  const sections = { destaque: top, melhores_do_ano: melhoresAtivo ? melhoresDoAno(e, c.melhores_do_ano) : '', noticias: otherNews, tecnologia: tech, datas: dates, extras, especial_fim_de_ano: special }
  const defaultOrder = ['destaque', 'melhores_do_ano', 'noticias', 'tecnologia', 'datas', 'extras', 'especial_fim_de_ano']
  const savedOrder = Array.isArray(c.ordem_secoes) ? c.ordem_secoes.filter((key) => defaultOrder.includes(key)) : []
  // Edições salvas antes mantêm o destaque no topo
  const sectionOrder = [...savedOrder]
  if (!sectionOrder.includes('melhores_do_ano')) sectionOrder.unshift('melhores_do_ano')
  if (!sectionOrder.includes('destaque')) sectionOrder.unshift('destaque')
  sectionOrder.push(...defaultOrder.filter((key) => !sectionOrder.includes(key)))
  $('out').innerHTML = sectionOrder.map((key) => sections[key]).join('') || '<p class="vazio">Esta edição ainda não tem conteúdo.</p>'
  initTechCarousel($('out'))
  initMelhores($('out'))
  initDatas($('out'))
  initEspecial($('out'))

  // Links de navegação só para as seções que existem
  const orderedNav = sectionOrder.flatMap((key) => key === 'extras'
    ? ex.map((x) => [1, slug(x.secao || x.titulo), x.secao || x.titulo])
    : key === 'destaque' ? [[p || sec.length === 1 || ev.length, 'destaque', p ? 'Destaque' : sec.length === 1 ? 'Notícias' : 'Eventos']]
    : key === 'melhores_do_ano' ? [[melhoresAtivo, 'melhores-do-ano', 'Os Melhores do Ano']]
      : key === 'noticias' ? [[sec.length > 1, 'noticias', 'Outras notícias']]
      : key === 'tecnologia' ? [[te.length, 'tecnologia', 'Tecnologia']]
        : key === 'datas' ? [[da.length, 'datas', 'Datas']]
          : [[especialFimDeAno, 'especial-fim-de-ano', 'Especial de fim de ano']])
  const nav = orderedNav
  $('anchors').innerHTML = nav.filter((n) => n[0]).map((n) => `<a href="#${n[1]}" data-s="${n[1]}">${esc(n[2])}</a>`).join('')
  document.title = `Connecta TI – Edição ${e.numero}`
}

export function renderArticle(e, article, metrics = {}, liked = []) {
  const date = longDate(e.publicada_em)
  $('masthead').innerHTML = `<div class="article-mast"><a href="./#${encodeURIComponent(e.id)}">← Voltar ao jornal</a><span>CONNECTA TI · EDIÇÃO ${String(e.numero).padStart(2, '0')}</span><small>${esc(date)}</small></div>`
  $('ticker').hidden = true
  $('anchors').innerHTML = ''
  document.querySelector('.acts').hidden = true
  const sourceLink = /^https?:\/\//i.test(article.link || '') ? `<a class="ler-mais" href="${esc(article.link)}" target="_blank" rel="noopener noreferrer">Acessar matéria original <span aria-hidden="true">↗</span></a>` : ''
  $('out').innerHTML = `<article class="article-page"><span class="rot">Reportagem</span><h1>${esc(article.titulo)}</h1>${article.resumo ? `<p class="lead">${esc(article.resumo)}</p>` : ''}${foto(article.imagem, 'article-image', article.legenda, article.descricao_imagem || article.legenda || article.titulo)}${paras(article.texto_completo || article.texto)}${sourceLink}${articleStats(e, article, metrics, liked)}<p class="article-source">Connecta TI · Jornal dos cursos de TI do CIMATEC · ${esc(date)}</p></article>`
  document.title = `${article.titulo} — Connecta TI`
}

export function renderDateDetail(e, date) {
  const [day, month] = dm(date.data)
  const fullDate = new Date(`${date.data}T12:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
  $('masthead').innerHTML = `<div class="article-mast"><a href="./#${encodeURIComponent(e.id)}">← Voltar ao jornal</a><span>CONNECTA TI · EDIÇÃO ${String(e.numero).padStart(2, '0')}</span><small>${esc(fullDate)}</small></div>`
  $('ticker').hidden = true
  $('anchors').innerHTML = ''
  document.querySelector('.acts').hidden = true
  $('out').innerHTML = `<article class="article-page date-page"><span class="rot">Agenda de tecnologia</span><div class="date-large"><b>${esc(day)}</b><span>${esc(month)}</span></div><h1>${esc(date.titulo)}</h1><p class="lead">Data importante no mundo da tecnologia.</p><p>Consulte os canais oficiais relacionados a esta data para conferir a programação e as informações mais recentes.</p>${date.link && /^https?:\/\//i.test(date.link) ? `<a class="ler-mais" href="${esc(date.link)}" target="_blank" rel="noopener noreferrer">Acessar informações relacionadas <span aria-hidden="true">↗</span></a>` : ''}<p class="article-source">Connecta TI · Jornal dos cursos de TI do CIMATEC</p></article>`
  document.title = `${date.titulo} — Connecta TI`
}
