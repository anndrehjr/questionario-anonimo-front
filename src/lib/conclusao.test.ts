import { describe, expect, it } from 'vitest';
import { fraseLideranca, lideranca, resumirPergunta } from './conclusao';
import { aplicarPrivacidade, escolherOcultos } from './privacidade';
import type { ResultadoPergunta, ResultadoQuiz } from '../types';

const ops = (...v: number[]) => v.map((votos, i) => ({ opcaoId: i + 1, texto: ['Peteca', 'Cabo de guerra', 'Perna de pau'][i] ?? 'X' + i, votos }));

describe('lideranca e frases', () => {
  it('maioria absoluta', () => expect(fraseLideranca(lideranca(ops(8, 2, 1)))).toBe('Peteca foi a escolha da maioria: 8 de 11 votos (73%).'));
  it('lidera com menos de 50%', () => { const l = lideranca(ops(6, 5, 4))!; expect(l.tipo).toBe('mais'); expect(fraseLideranca(l)).toBe('Peteca foi a mais escolhida, com 6 de 15 votos (40%).'); expect(fraseLideranca(lideranca(ops(8, 4, 3)))).toContain('maioria'); });
  it('exatamente 50% é metade, não maioria', () => { const l = lideranca(ops(3, 2, 1))!; expect(l.tipo).toBe('metade'); expect(fraseLideranca(l)).toContain('metade'); });
  it('mantém empate', () => { const l = lideranca(ops(4, 4, 1))!; expect(l.opcoes).toHaveLength(2); expect(fraseLideranca(l)).toBe('Peteca e Cabo de guerra empataram na liderança, com 4 votos cada, de 9 (44% cada).'); });
  it('sem votos não há moda nem empate', () => { expect(lideranca(ops(0, 0, 0))).toBeNull(); expect(fraseLideranca(null)).toBe('Ainda não há respostas.'); });
  it('percentuais próximos arredondados não viram empate falso', () => expect(lideranca(ops(34, 33, 33))!.empate).toBe(false));
});

const pergunta = (opcoes: ResultadoPergunta['opcoes']): ResultadoPergunta => ({ perguntaId: 1, enunciado: 'P', totalVotos: opcoes.reduce((s, o) => s + o.votos, 0), opcoes });
const faixas = [{ chave: 'a', rotulo: 'A' }, { chave: 'b', rotulo: 'B' }];

describe('média de votos e perfil', () => {
  it('média inclui alternativa com zero voto', () => expect(resumirPergunta(pergunta(ops(6, 3, 0)), {}).textoMedia).toBe('3,0 votos por alternativa'));
  it('sem coleta de perfil: só o geral', () => { const r = resumirPergunta(pergunta(ops(6, 3, 0)), { coletaPerfil: false }); expect(r.mostrarPerfil).toBe(false); expect(r.generos).toEqual([]); });
  it('respostas antigas sem perfil: denominador do grupo e nota', () => {
    const p = pergunta([{ opcaoId: 1, texto: 'X', votos: 14, porGenero: { homem: 5, mulher: 5 }, porFaixa: { a: 10 } }, { opcaoId: 2, texto: 'Y', votos: 4, porGenero: { homem: 0, mulher: 0 }, porFaixa: {} }]);
    const r = resumirPergunta(p, { coletaPerfil: true, faixas });
    expect(r.total).toBe(18); expect(r.generos[0].total).toBe(5); expect(r.generos[0].lideranca!.opcoes[0].percentual).toBe(100);
    expect(r.notaPerfil).toContain('8 respostas sem perfil');
  });
});

describe('privacidade', () => {
  it('oculta grupos de 1 a 4 e complementa quando só um fica oculto', () => {
    expect(escolherOcultos({ a: 3, b: 9, c: 6 }, [], 5).sort()).toEqual(['a', 'c']);
    expect(escolherOcultos({ a: 3, b: 9 }, [], 5).sort()).toEqual(['a', 'b']);
    expect(escolherOcultos({ a: 5, b: 9 }, [], 5)).toEqual([]);
    expect(escolherOcultos({ a: 0, b: 9 }, [], 5)).toEqual([]);
  });
  it('sem mínimo (padrão): nenhum grupo com voto é ocultado e as contagens ficam intactas', () => {
    const q: ResultadoQuiz = { quizId: 1, titulo: 'T', totalParticipacoes: 3, coletaPerfil: true, faixas,
      perguntas: [pergunta([{ opcaoId: 1, texto: 'X', votos: 2, porGenero: { homem: 1, mulher: 1 }, porFaixa: { a: 1, b: 1 } }, { opcaoId: 2, texto: 'Y', votos: 1, porGenero: { homem: 1 }, porFaixa: { a: 1 } }])] };
    const r = aplicarPrivacidade(q);
    expect(r.perguntas[0].gruposOcultos).toEqual({ genero: [], faixa: [] });
    expect(r.perguntas[0].opcoes[0].porGenero).toEqual({ homem: 1, mulher: 1 });
    expect(resumirPergunta(r.perguntas[0], r).generos.every((g) => !g.oculto)).toBe(true);
  });
  it('grupos já ocultados pela API continuam ocultos (compatibilidade)', () => {
    const q: ResultadoQuiz = { quizId: 1, titulo: 'T', totalParticipacoes: 3, coletaPerfil: true, faixas,
      perguntas: [{ ...pergunta([{ opcaoId: 1, texto: 'X', votos: 3, porGenero: { mulher: 3 }, porFaixa: {} }]), gruposOcultos: { genero: ['homem'], faixa: ['a'] } }] };
    expect(aplicarPrivacidade(q).perguntas[0].gruposOcultos!.genero).toContain('homem');
  });
});

describe('pergunta sem respostas', () => {
  it('mostra ausência de respostas, sem moda, média nem recortes', () => {
    const r = resumirPergunta(pergunta(ops(0, 0, 0)), { coletaPerfil: true, faixas });
    expect(r.frase).toBe('Ainda não há respostas.'); expect(r.lideranca).toBeNull(); expect(r.mediaVotos).toBeNull(); expect(r.generos).toEqual([]);
  });
});
