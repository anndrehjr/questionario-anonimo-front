import { expect, it } from 'vitest';
import { ATIVIDADE_PERSONALIDADES, conteudoDoQuiz, perguntaDoConteudo } from './personalidades';

it('biografias só valem para a atividade correta', () => {
  expect(conteudoDoQuiz('cultura-indigena-e-personalidades-negras')).toBe(ATIVIDADE_PERSONALIDADES);
  expect(conteudoDoQuiz('ideias-para-a-turma')).toBeUndefined();
  expect(conteudoDoQuiz(undefined)).toBeUndefined();
});
it('identifica só a pergunta com as três personalidades (sem acento e sem maiúsculas)', () => {
  const op = (t: string) => ({ opcaoId: 1, texto: t, votos: 0 });
  expect(perguntaDoConteudo(ATIVIDADE_PERSONALIDADES, { opcoes: ['zumbi dos palmares', 'Machado de Assis', 'RUTH DE SOUZA'].map(op) })).toBe(true);
  expect(perguntaDoConteudo(ATIVIDADE_PERSONALIDADES, { opcoes: ['Pesca', 'Caça', 'Cultivo'].map(op) })).toBe(false);
});
it('cada personalidade tem texto e ao menos uma fonte https', () => {
  for (const p of ATIVIDADE_PERSONALIDADES.personalidades) { expect(p.resumo.length).toBeGreaterThan(0); expect(p.fontes.every((f) => f.url.startsWith('https://'))).toBe(true); }
});
