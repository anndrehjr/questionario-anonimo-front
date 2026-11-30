import { describe, expect, it } from 'vitest';
import { resumirPergunta } from './conclusao';
import { compararGrupos, construirFicha } from './ficha';
import { ATIVIDADE_PERSONALIDADES } from './personalidades';
import { aplicarPrivacidade } from './privacidade';
import { gruposDaVisao, recorte, visoesDisponiveis } from './recorte';
import type { ResultadoQuiz } from '../types';

const faixas = [{ chave: 'a', rotulo: 'Faixa A' }, { chave: 'b', rotulo: 'Faixa B' }, { chave: 'c', rotulo: 'Faixa C' }];
// 12 votos: homens (6) preferem X; mulheres (6) preferem Y; faixa A (6) X; faixa B (6) Y; faixa C vazia
const quiz = (): ResultadoQuiz => ({
  quizId: 1, titulo: 'T', totalParticipacoes: 12, coletaPerfil: true, faixas,
  perguntas: [{ perguntaId: 1, enunciado: 'Se você aprendesse alguma prática indígena, qual seria?', totalVotos: 12, opcoes: [
    { opcaoId: 1, texto: 'Pesca', votos: 6, porGenero: { homem: 5, mulher: 1 }, porFaixa: { a: 5, b: 1 } },
    { opcaoId: 2, texto: 'Caça', votos: 4, porGenero: { homem: 1, mulher: 3 }, porFaixa: { a: 1, b: 3 } },
    { opcaoId: 3, texto: 'Cultivo', votos: 2, porGenero: { homem: 0, mulher: 2 }, porFaixa: { a: 0, b: 2 } },
  ] }],
});

describe('recorte por visão', () => {
  const q = quiz(); const p = q.perguntas[0];
  it('geral usa todos os votos', () => { const r = recorte(p, 'geral', null, q); expect(r.estado).toBe('ok'); expect(r.total).toBe(12); });
  it('gênero e faixa usam só os votos do grupo e mudam a liderança', () => {
    expect(recorte(p, 'genero', 'homem', q).opcoes.map((o) => o.votos)).toEqual([5, 1, 0]);
    expect(recorte(p, 'genero', 'mulher', q).opcoes.map((o) => o.votos)).toEqual([1, 3, 2]);
    expect(recorte(p, 'idade', 'b', q).total).toBe(6);
  });
  it('faixa sem votos: sem respostas', () => expect(recorte(p, 'idade', 'c', q).estado).toBe('sem-respostas'));
  it('grupo marcado como oculto pela API: oculto, sem contagens', () => {
    const r2 = quiz(); r2.perguntas[0].gruposOcultos = { genero: ['homem'], faixa: [] };
    expect(recorte(r2.perguntas[0], 'genero', 'homem', r2).estado).toBe('oculto');
    expect(recorte(r2.perguntas[0], 'genero', 'homem', r2).total).toBe(0);
  });
  it('sem mínimo: grupo pequeno (1 voto) aparece', () => {
    const r3 = aplicarPrivacidade({ ...quiz(), perguntas: [{ ...quiz().perguntas[0], opcoes: [{ opcaoId: 1, texto: 'X', votos: 1, porGenero: { homem: 1 }, porFaixa: { a: 1 } }] }] });
    expect(recorte(r3.perguntas[0], 'genero', 'homem', r3)).toMatchObject({ estado: 'ok', total: 1 });
  });
  it('sem coleta de perfil: só Geral e perspectiva indisponível', () => {
    const s = { ...quiz(), coletaPerfil: false };
    expect(visoesDisponiveis(s)).toEqual(['geral']); expect(gruposDaVisao('genero', s)).toEqual([]);
    expect(recorte(s.perguntas[0], 'genero', 'homem', s).estado).toBe('indisponivel');
  });
  it('visões com perfil: geral, gênero e idade', () => expect(visoesDisponiveis(quiz())).toEqual(['geral', 'genero', 'idade']));
});

describe('ficha da conclusão', () => {
  it('compara grupos sem inventar: liderança muda entre homens e mulheres', () => {
    const q = quiz(); const f = construirFicha(resumirPergunta(q.perguntas[0], q), 1, ATIVIDADE_PERSONALIDADES);
    expect(f.tema).toBe('Práticas indígenas');
    expect(f.mostrou).toContain('Pesca recebeu metade dos votos: 6 de 12 votos (50%)');
    expect(f.comparacoes[0]).toBe('A liderança muda entre homens e mulheres: Homens — Pesca; Mulheres — Caça.');
    expect(f.estudar).toContain('povos indígenas');
  });
  it('mesma liderança em todos os grupos', () => {
    const q = quiz(); q.perguntas[0].opcoes = [{ opcaoId: 1, texto: 'Pesca', votos: 12, porGenero: { homem: 6, mulher: 6 }, porFaixa: { a: 6, b: 6 } }, { opcaoId: 2, texto: 'Caça', votos: 0, porGenero: {}, porFaixa: {} }];
    const r = resumirPergunta(q.perguntas[0], q);
    expect(compararGrupos(r.generos, 'homens e mulheres', 'Entre homens e mulheres')).toBe('Entre homens e mulheres, Pesca foi a mais escolhida.');
  });
  it('sem votos ou um único grupo: sem comparação e sem número inventado', () => {
    const q = quiz(); q.perguntas[0].opcoes.forEach((o) => { o.votos = 0; o.porGenero = {}; o.porFaixa = {}; });
    const f = construirFicha(resumirPergunta(q.perguntas[0], q), 1, ATIVIDADE_PERSONALIDADES);
    expect(f.mostrou).toBe('Ainda não há respostas para esta pergunta.'); expect(f.comparacoes).toEqual([]); expect(f.estudar.length).toBeGreaterThan(10);
  });
  it('quiz de outro assunto usa texto genérico', () => {
    const q = { ...quiz(), coletaPerfil: false }; const f = construirFicha(resumirPergunta(q.perguntas[0], q), 3);
    expect(f.tema).toBe('Questão 3'); expect(f.comparacoes).toEqual([]);
  });
});
