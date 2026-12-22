// Página individual do aluno homenageado: ?edicao=<id>&aluno=<0 a 4>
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
    ${i < 4 || coordenacao ? `<aside><h2>Aluno Destaque</h2>${i < 4 ? '<p><strong>Nota máxima na prova SAEP SENAI.</strong></p>' : ''}${coordenacao ? paras(coordenacao) : ''}</aside>` : ''}
    <div class="aluno-acoes"><button type="button" data-a="link">Copiar link</button><a data-a="linkedin" target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(location.href)}">Compartilhar no LinkedIn</a><button type="button" data-a="pdf">Salvar em PDF</button><button type="button" data-a="imagem">Baixar imagem</button></div></div></article>`
  document.title = `${a.nome} — Melhores do Ano ${ano}`
  const botao = (nome) => $('out').querySelector(`[data-a="${nome}"]`)
  botao('link').onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); toast('Link copiado!') } catch { prompt('Copie o link:', location.href) }
  }
  botao('pdf').onclick = () => window.print()
  botao('imagem').onclick = () => baixarImagem(a, i, ano, obrigado)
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

// Cartão 1080 x 1350 (formato 4:5), desenhado no navegador
async function baixarImagem(a, i, ano, obrigado) {
  const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 })
  const x = c.getContext('2d')
  const [foto] = await Promise.all([carregar(a.imagem), document.fonts?.load("700 60px 'Playfair Display'")])
  const fundo = x.createLinearGradient(0, 0, 0, 1350)
  fundo.addColorStop(0, '#24427a'); fundo.addColorStop(1, '#0d1a36')
  x.fillStyle = fundo; x.fillRect(0, 0, 1080, 1350)
  x.strokeStyle = '#e8b94a'; x.lineWidth = 4; x.strokeRect(36, 36, 1008, 1278)
  x.textAlign = 'center'
  let y = 110
  const escrever = (texto, fonte, cor, altura) => {
    x.font = fonte; x.fillStyle = cor
    let linha = ''
    for (const palavra of texto.split(/\s+/)) {
      const teste = linha ? `${linha} ${palavra}` : palavra
      if (linha && x.measureText(teste).width > 900) { x.fillText(linha, 540, y); y += altura; linha = palavra } else linha = teste
    }
    x.fillText(linha, 540, y); y += altura
  }
  escrever(`MELHORES DO ANO ${ano}`, "700 54px 'Playfair Display', Georgia, serif", '#e8b94a', 58)
  escrever((i < 4 ? 'Nota máxima na prova SAEP SENAI' : VAGAS[i].selo).toUpperCase(), '700 26px sans-serif', '#fff', 34)
  if (foto) {
    const L = 420, A = 500, k = Math.max(L / foto.width, A / foto.height), w = L / k, h = A / k
    x.drawImage(foto, (foto.width - w) / 2, (foto.height - h) / 4, w, h, 330, y, L, A)
    x.strokeRect(330, y, L, A)
    y += A + 75
  } else y += 150
  escrever(a.nome, "700 52px 'Playfair Display', Georgia, serif", '#fff', 58)
  escrever([a.curso, a.turma && `Turma ${a.turma}`].filter(Boolean).join(' | '), '26px sans-serif', '#c9d4ee', 58)
  if (a.frase) escrever(`“${limpo(a.frase)}”`, 'italic 32px Georgia, serif', '#f6dfa4', 44)
  // Trajetória no espaço livre: diminui a letra até caber e, se ainda não couber, corta com reticências
  const historia = limpo(a.trajetoria).replace(/\s+/g, ' ')
  if (historia) {
    y += 20
    let tamanho = 30, linhas, altura, maximo
    do {
      tamanho -= 2
      altura = Math.round(tamanho * 1.45)
      x.font = `${tamanho}px sans-serif`
      linhas = ['']
      for (const palavra of historia.split(' ')) {
        const atual = linhas[linhas.length - 1], teste = atual ? `${atual} ${palavra}` : palavra
        if (atual && x.measureText(teste).width > 880) linhas.push(palavra)
        else linhas[linhas.length - 1] = teste
      }
      maximo = Math.max(0, Math.floor((1175 - y) / altura) + 1)
    } while (linhas.length > maximo && tamanho > 20)
    if (linhas.length > maximo) {
      linhas = linhas.slice(0, maximo)
      if (maximo) linhas[maximo - 1] = `${linhas[maximo - 1].replace(/\s+\S*$/, '')}…`
    }
    x.fillStyle = '#fff'
    for (const linha of linhas) { x.fillText(linha, 540, y); y += altura }
  }
  y = 1225
  escrever(obrigado, '24px sans-serif', '#fff', 40)
  escrever('Coordenação dos cursos de TI · SENAI CIMATEC', '700 22px sans-serif', '#e8b94a', 30)
  try {
    c.toBlob((blob) => {
      const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `melhores-do-ano-${a.nome.toLowerCase().replace(/\s+/g, '-')}.png` })
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      if (a.imagem && !foto) toast('A foto não pôde ser incluída. Anexe o arquivo pelo painel.')
    })
  } catch { toast('Não foi possível gerar a imagem. Use “Salvar em PDF”.') }
}
