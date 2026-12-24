// Página individual do aluno homenageado: ?edicao=<id>&aluno=<0 a 6>
import { $, esc, paras, img, longDate, toast } from './util.js'
import { VAGAS, COORDENACAO_PADRAO } from './melhores.js'

const limpo = (t) => String(t || '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*>#_]/g, '').trim()

export function renderAluno(e, i) {
  const cfg = e.conteudo?.melhores_do_ano, a = cfg?.alunos?.[i]
  if (cfg?.ativo !== 'sim' || !a?.nome) return false
  const ano = String(e.publicada_em).slice(0, 4)
  const obrigado = i === 4 ? 'Obrigado por levar o nome do SENAI CIMATEC às competições e hackathons.' : 'Obrigado por representar o SENAI CIMATEC com tanta excelência.'
  const coordenacao = cfg.coordenacao ?? COORDENACAO_PADRAO
  $('masthead').innerHTML = `<div class="article-mast"><a href="./#${encodeURIComponent(e.id)}">← Voltar ao jornal</a><span>CONNECTA TI · MELHORES DO ANO ${esc(ano)}</span><small>${esc(longDate(e.publicada_em))}</small></div>`
  $('ticker').hidden = true
  $('anchors').innerHTML = ''
  document.querySelector('.acts').hidden = true
  $('out').innerHTML = `<article class="article-page aluno-page">
    <header>${img(a.imagem, '', `Foto de ${a.nome}`)}<div><span class="aluno-selo">${esc(VAGAS[i].selo)}</span><h1>${esc(a.nome)}</h1><p class="aluno-obrigado">${obrigado}</p><p class="aluno-curso">${[a.curso, a.turma && `Turma ${a.turma}`].filter(Boolean).map(esc).join(' | ')}</p></div></header>
    <div class="aluno-corpo">
    ${a.frase ? `<blockquote>“${esc(limpo(a.frase))}”</blockquote>` : ''}
    ${a.trajetoria ? `<h2>Minha trajetória</h2>${paras(a.trajetoria)}` : ''}
    ${i !== 4 || coordenacao ? `<aside><h2>Aluno Destaque</h2>${i !== 4 ? '<p><strong>Nota máxima na prova SAEP SENAI.</strong></p>' : ''}${coordenacao ? paras(coordenacao) : ''}</aside>` : ''}
    <div class="aluno-acoes"><button type="button" data-a="link">Copiar link</button><a data-a="linkedin" target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(location.href)}">Compartilhar no LinkedIn</a><button type="button" data-a="pdf">Salvar em PDF</button><button type="button" data-a="imagem">Baixar imagem</button></div></div></article>`
  document.title = `${a.nome} — Melhores do Ano ${ano}`
  const botao = (nome) => $('out').querySelector(`[data-a="${nome}"]`)
  botao('link').onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); toast('Link copiado!') } catch { prompt('Copie o link:', location.href) }
  }
  botao('pdf').onclick = () => window.print()
  botao('imagem').onclick = () => baixarImagem(a, i, coordenacao)
  return true
}

const carregar = (src) => new Promise((ok) => {
  if (!src) return ok(null)
  const foto = new Image()
  foto.crossOrigin = 'anonymous'
  foto.onload = () => ok(foto)
  foto.onerror = () => ok(null)
  foto.src = src
})

function salvar(c, a, foto) {
  try {
    c.toBlob((blob) => {
      const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `melhores-do-ano-${a.nome.toLowerCase().replace(/\s+/g, '-')}.png` })
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      if (a.imagem && !foto) toast('A foto não pôde ser incluída. Anexe o arquivo pelo painel.')
    })
  } catch { toast('Não foi possível gerar a imagem. Use “Salvar em PDF”.') }
}

// Cartão 1080 x 1350 (formato 4:5): arte pronta (título e rodapé) com foto, nome, curso, frase e agradecimento por cima.
// As artes trazem o ano 2026: para outro ano, troque os arquivos em public/melhores/.
async function baixarImagem(a, i, coordenacao) {
  const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 })
  const x = c.getContext('2d')
  const arte = i === 4 ? '/melhores/fundo-competicoes.webp' : '/melhores/fundo-saep.webp'
  const [fundo, foto] = await Promise.all([carregar(arte), carregar(a.imagem), document.fonts?.load("700 52px 'Playfair Display'")])
  if (!fundo) return toast('Não foi possível carregar o fundo da imagem. Tente novamente.')
  x.drawImage(fundo, 0, 0, 1080, 1350)
  x.textAlign = 'center'
  const quebrar = (texto, fonte) => {
    x.font = fonte
    const linhas = ['']
    for (const palavra of texto.split(/\s+/).filter(Boolean)) {
      const atual = linhas[linhas.length - 1], teste = atual ? `${atual} ${palavra}` : palavra
      if (atual && x.measureText(teste).width > 880) linhas.push(palavra)
      else linhas[linhas.length - 1] = teste
    }
    return linhas
  }
  const blocos = [
    [a.nome, "700 52px 'Playfair Display', Georgia, serif", '#fff', 58, 0],
    [a.curso, '28px sans-serif', '#f9c74f', 36, 4],
    [a.frase && `“${limpo(a.frase)}”`, 'italic 30px Georgia, serif', '#f6dfa4', 40, 22],
    [coordenacao && limpo(coordenacao), '25px sans-serif', '#fff', 36, 28]
  ].filter(([texto]) => texto).map(([texto, fonte, cor, altura, antes]) => ({ linhas: quebrar(texto, fonte), fonte, cor, altura, antes }))
  const alturaTexto = blocos.reduce((t, b) => t + b.antes + b.linhas.length * b.altura, 0)
  // A foto ocupa o que sobra entre o título e o rodapé
  const A = Math.max(260, Math.min(550, 1160 - 236 - 30 - alturaTexto)), L = Math.round(A * 0.84)
  let y = 236
  if (foto) {
    const k = Math.max(L / foto.width, A / foto.height), w = L / k, h = A / k
    x.drawImage(foto, (foto.width - w) / 2, (foto.height - h) / 4, w, h, 540 - L / 2, y, L, A)
    x.strokeStyle = '#f9c74f'; x.lineWidth = 4; x.strokeRect(540 - L / 2, y, L, A)
  }
  y += A + 30
  x.textBaseline = 'top'
  for (const b of blocos) {
    y += b.antes
    x.font = b.fonte; x.fillStyle = b.cor
    for (const linha of b.linhas) { x.fillText(linha, 540, y); y += b.altura }
  }
  salvar(c, a, foto)
}
