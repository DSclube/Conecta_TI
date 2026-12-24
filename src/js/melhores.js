// Seção "Os Melhores do Ano": 6 alunos Top One SAEP + 1 destaque em competições e hackathons.
// Dados em edicao.conteudo.melhores_do_ano, sem alterar o banco:
//   { ativo: 'sim' | 'nao', alunos: [{ imagem, nome, curso, turma, frase, trajetoria }] }
// A posição define a área: 0 a 3, 5 e 6 = Top One SAEP, 4 = competições e hackathons.
// O 5º e o 6º alunos SAEP ficam nas posições 5 e 6 para não mudar os dados e links já salvos.

export const CURSOS = ['Informática para Internet', 'Ford Enter', 'Pós-Técnico em Desenvolvimento de Aplicação para I.A.', 'Pós-Técnico em Cybersegurança', 'Desenvolvimento de Sistemas', 'Redes de Computadores']

const SAEP = { selo: 'Top One SAEP', titulo: 'Top One SAEP', dica: 'Nota máxima na prova SAEP SENAI.' }
export const VAGAS = [SAEP, SAEP, SAEP, SAEP, { selo: 'Destaque em competições e hackathons', titulo: 'Competições e hackathons', dica: 'Destaque nas competições e hackathons do SENAI.' }, SAEP, SAEP]
// Ordem de exibição: todos os SAEP juntos e o destaque de competições por último
export const ORDEM_VAGAS = [0, 1, 2, 3, 5, 6, 4]

export const MENSAGEM_PADRAO = 'Parabéns a todos os alunos pela conquista da nota máxima no SAEP! Essa conquista reflete a dedicação, o esforço e o compromisso de vocês com a excelência. Obrigado por representarem tão bem nossa instituição!'

export const COORDENACAO_PADRAO = 'A coordenação dos cursos de TI do SENAI CIMATEC parabeniza você por esta conquista. Sua dedicação inspira colegas e professores e mostra o valor de uma formação construída com esforço e compromisso. Desejamos muito sucesso nos próximos passos da sua carreira.'
