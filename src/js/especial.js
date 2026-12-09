// Seção "Especial de fim de ano": homenagem dos estudantes aos docentes.
// - Ativada por edição no painel (especial_fim_de_ano.ativo === 'sim'); a imagem vem do mesmo painel.
// - As mensagens (tabela mensagens_fim_ano) só aparecem depois de aprovadas.
// - A lista rola dentro de uma área de altura fixa; as mensagens são reveladas em lotes.
import { esc, foto } from './util.js'

export const LOTE = 8

const PESSOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.6" fill="currentColor"/><path d="M4.5 20c.4-4 3.4-6.2 7.5-6.2s7.1 2.2 7.5 6.2z" fill="currentColor"/></svg>'
const CORACAO = '<svg class="esp-coracao" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/></svg>'

function mensagem(item, i) {
  const aluno = String(item.aluno || '').trim()   // a maioria é anônima; só aparece se o aluno se identificou
  const curso = String(item.curso || '').trim()
  return `<li class="esp-msg"${i >= LOTE ? ' hidden' : ''}><span class="esp-avatar${aluno ? '' : ' anonimo'}">${PESSOA}</span>`
    + `<div class="esp-quem"><strong>${aluno ? esc(aluno) : 'Aluno anônimo'}</strong><small>${curso ? `${esc(curso)} · ` : ''}Para ${esc(item.professor)}</small></div>`
    + `<p>${esc(item.mensagem)} ${CORACAO}</p></li>`
}

// Espaços reservados enquanto não há mensagens aprovadas
const vaga = '<li class="esp-msg vaga" aria-hidden="true"><span class="esp-avatar anonimo">' + PESSOA + '</span><div class="esp-quem"><i></i><i></i></div><div class="esp-linhas"><i></i><i></i></div></li>'

const FLOCOS = [['3%', '56%', 34, 0], ['44%', '30%', 30, 5], ['86%', '3%', 40, 2], ['90%', '93%', 36, 1]]
const decoracao = `<div class="esp-deco" aria-hidden="true">${FLOCOS.map(([t, l, s, d]) => `<img class="esp-floco" src="/natal/floco.webp" alt="" width="${s}" style="--t:${t};--l:${l};--s:${s}px;--d:${d}s">`).join('')}</div>`

export function secaoEspecial(especial, mensagens) {
  const lista = mensagens.length ? mensagens.map(mensagem).join('') : vaga.repeat(3)
  const legenda = especial.legenda
  return `<section id="especial-fim-de-ano" class="sec esp" aria-labelledby="esp-titulo">${decoracao}`
    + `<h2 id="esp-titulo" class="esp-titulo">Especial de fim de ano</h2>`
    + `<div class="esp-grade">`
    + `<div class="esp-midia">${foto(especial.imagem, 'esp-imagem', legenda, especial.descricao_imagem || legenda || 'Imagem do especial de fim de ano')}</div>`
    + `<div class="esp-conteudo"><img class="esp-arvore" src="/natal/arvore.webp" alt="" width="560" height="580" aria-hidden="true" decoding="async">`
    + `<span class="esp-selo">Edição especial</span>`
    + `<h3 class="esp-sub">Homenagem dos estudantes para nossos <span class="esp-nota10">docentes nota 10</span></h3>`
    + (mensagens.length ? '' : '<p class="esp-vazio" role="status">As mensagens dos estudantes aparecerão aqui.</p>')
    + `<ul class="esp-lista" tabindex="0" aria-label="Mensagens dos estudantes para os docentes">${lista}</ul></div></div>`
    + `<div class="esp-acoes"><button class="btn esp-mais" type="button" data-esp-mais${mensagens.length > LOTE ? '' : ' hidden'}>Carregar mais mensagens <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
    + `<details class="esp-enviar"><summary>Deixe também a sua mensagem</summary>`
    + `<form id="year-message-form" class="year-message-form"><label>Docente homenageado<input name="professor" type="text" maxlength="120" required placeholder="Nome do professor"></label>`
    + `<label>Mensagem<textarea name="mensagem" maxlength="1000" minlength="10" rows="4" required placeholder="Escreva sua mensagem com carinho"></textarea></label>`
    + `<p class="year-message-privacy">O envio é anônimo. Se quiser, você pode se identificar no campo da mensagem. A mensagem será publicada somente após aprovação.</p>`
    + `<button class="btn year-message-submit" type="submit">Enviar mensagem</button><p id="year-message-status" class="year-message-status" role="status" aria-live="polite"></p></form></details></div></section>`
}

// Revela mais mensagens ao clicar no botão ou ao chegar ao fim da rolagem
export function initEspecial(root = document) {
  // Ao abrir "Deixe também a sua mensagem", leva o formulário para o meio da tela
  // (no celular ele abria na base da página, escondido pelo rodapé fixo, e parecia que nada acontecia)
  const envio = root.querySelector('.esp-enviar')
  envio?.addEventListener('toggle', () => {
    if (!envio.open) return
    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() => envio.querySelector('form')?.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth', block: 'center' }))
  })
  const lista = root.querySelector('.esp-lista')
  const botao = root.querySelector('[data-esp-mais]')
  if (!lista || !botao) return
  const restantes = () => [...lista.querySelectorAll('.esp-msg[hidden]')]
  const mais = () => {
    restantes().slice(0, LOTE).forEach((li) => { li.hidden = false })
    if (!restantes().length) botao.hidden = true
  }
  botao.addEventListener('click', mais)
  lista.addEventListener('scroll', () => {
    if (restantes().length && lista.scrollTop + lista.clientHeight >= lista.scrollHeight - 48) mais()
  }, { passive: true })
}

// PDF: a lista não rola no papel, então revelamos as mensagens (até um limite) antes de imprimir
const LIMITE_PDF = 40
window.addEventListener('beforeprint', () => {
  const lista = document.querySelector('.esp-lista')
  if (!lista) return
  const itens = [...lista.querySelectorAll('.esp-msg')]
  itens.slice(0, LIMITE_PDF).forEach((li) => { li.hidden = false })
  lista.dataset.restantes = String(lista.querySelectorAll('.esp-msg[hidden]').length)
})
