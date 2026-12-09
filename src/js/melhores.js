// Seção "Os Melhores do Ano": categorias e cursos definidos na proposta da coordenação.
// Usado pelo painel (campos de preenchimento) e pelo jornal (exibição).
// Os dados ficam em edicao.conteudo.melhores_do_ano, sem alterar o banco:
//   { ativo: 'sim' | 'nao', vencedores: { <categoria>: { <curso>: 'Nome' } } }

export const CURSOS = [
  ['info_internet', 'Informática para Internet', 'Informática p/ Internet'],
  ['ford_enter', 'Ford Enter', 'Ford Enter'],
  ['pos_ia', 'Pós-Técnico em Desenvolvimento de Aplicação para I.A.', 'Pós-Técnico em I.A.'],
  ['pos_ciber', 'Pós-Técnico em Cybersegurança', 'Pós-Técnico em Cybersegurança'],
  ['ds', 'Desenvolvimento de Sistemas', 'Desenv. de Sistemas'],
  ['redes', 'Redes de Computadores', 'Redes de Computadores']
]

export const CATEGORIAS = [
  { id: 'destaque_academico', descricao: (ano) => 'Maior média geral do ano entre os alunos que seguem em andamento no curso.', titulo: 'Destaque Acadêmico', rotulo: 'Um por curso', porCurso: true, icone: 'capelo',
    criterio: 'Maior média geral no ano entre os alunos do curso que seguem em andamento (relatório do sistema acadêmico).' },
  { id: 'presenca_ouro', descricao: (ano) => 'O aluno mais assíduo: a maior frequência ao longo de todo o ano.', titulo: 'Presença de Ouro', rotulo: 'Um por curso', porCurso: true, icone: 'estrela',
    criterio: 'Maior frequência no ano (relatório de frequência do sistema).' },
  { id: 'mestre_projetos', descricao: (ano) => 'Maior nota no projeto de conclusão do curso.', titulo: 'Mestre dos Projetos', rotulo: 'Um por curso', porCurso: true, icone: 'codigo',
    criterio: 'Maior nota no projeto de conclusão do curso.' },
  { id: 'destaque_concluinte', descricao: (ano) => `Maior média geral entre os alunos que concluem o curso em ${ano}.`, titulo: 'Destaque Concluinte', rotulo: 'Um por curso', porCurso: true, icone: 'trofeu',
    criterio: 'Maior média geral entre os alunos que concluem o curso no ano (relatório de média, turmas concluintes).' },
  { id: 'eventos_competicoes', descricao: (ano) => 'Alunos que representaram os cursos em hackathons, feiras, olimpíadas e competições.', titulo: 'Destaque em Eventos', rotulo: 'Classificação Geral', porCurso: false, icone: 'equipe',
    criterio: 'Alunos que representaram os cursos em hackathons, feiras, olimpíadas ou competições. Classificação geral, sem indicado por curso. Escreva um nome por linha.' }
]

const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`
export const ICONES = {
  capelo: svg('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.3 2.7 3 6 3s6-1.7 6-3v-4.5"/><path d="M22 9v6"/>'),
  estrela: svg('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>'),
  codigo: svg('<rect x="3.5" y="5" width="17" height="11.5" rx="1.6"/><path d="M2 19.5h20"/><path d="M10 8.8L7.8 10.8 10 12.8M14 8.8l2.2 2-2.2 2"/>'),
  trofeu: svg('<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5v1.5A3 3 0 008 10.5M16 6h3v1.5a3 3 0 01-3 3"/><path d="M12 13v3.5M8.5 20h7M10 16.5h4V20h-4z"/>'),
  equipe: svg('<circle cx="12" cy="8" r="3"/><circle cx="5.5" cy="10" r="2.2"/><circle cx="18.5" cy="10" r="2.2"/><path d="M6.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5z"/><path d="M1.5 18c0-2.2 1.7-3.8 4-3.8M22.5 18c0-2.2-1.7-3.8-4-3.8"/>')
}

export const vencedoresDe = (cfg, cat, curso) => String(cfg?.vencedores?.[cat]?.[curso] ?? '').trim()
