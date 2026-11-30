import type { Genero, ResultadoPergunta, ResultadoQuiz } from '../types';

/** Menor número de respostas (na mesma pergunta) para mostrar um grupo. Decisão do professor: 1 = sem mínimo (todo grupo com voto aparece). */
export const MIN_GRUPO = 1;
const GENEROS: Genero[] = ['homem', 'mulher'];

/** Chaves a ocultar: grupos com 1 a 4 respostas e, se só um foi ocultado, o menor outro grupo (evita achar o oculto por subtração). */
export function escolherOcultos(totais: Record<string, number>, jaOcultos: string[] = [], minimo = MIN_GRUPO): string[] {
  const ocultos = new Set(jaOcultos);
  for (const [chave, n] of Object.entries(totais)) if (n > 0 && n < minimo) ocultos.add(chave);
  if (ocultos.size === 1) {
    const outro = Object.entries(totais).filter(([c, n]) => n > 0 && !ocultos.has(c)).sort((a, b) => a[1] - b[1])[0];
    if (outro) ocultos.add(outro[0]);
  }
  return [...ocultos];
}

function totaisPor(pergunta: ResultadoPergunta, chaves: string[], campo: 'porGenero' | 'porFaixa'): Record<string, number> {
  const totais: Record<string, number> = {};
  for (const chave of chaves) totais[chave] = pergunta.opcoes.reduce((soma, o) => soma + ((o[campo] as Record<string, number> | undefined)?.[chave] ?? 0), 0);
  return totais;
}

function limpar(mapa: Record<string, number> | undefined, ocultos: string[]) {
  if (!mapa) return mapa;
  return Object.fromEntries(Object.entries(mapa).filter(([chave]) => !ocultos.includes(chave)));
}

/** Aplica a regra de grupos pequenos. É idempotente: se a API já ocultou, apenas preserva a lista; se a API for antiga, protege aqui. */
export function aplicarPrivacidade(dados: ResultadoQuiz): ResultadoQuiz {
  if (!dados.coletaPerfil) return dados;
  const chavesFaixa = (dados.faixas ?? []).map((f) => f.chave);
  return {
    ...dados, privacidade: { minimoGrupo: MIN_GRUPO },
    perguntas: dados.perguntas.map((p) => {
      const genero = escolherOcultos(totaisPor(p, GENEROS, 'porGenero'), p.gruposOcultos?.genero);
      const faixa = escolherOcultos(totaisPor(p, chavesFaixa, 'porFaixa'), p.gruposOcultos?.faixa);
      return {
        ...p, gruposOcultos: { genero, faixa },
        opcoes: p.opcoes.map((o) => ({ ...o, porGenero: limpar(o.porGenero, genero) as typeof o.porGenero, porFaixa: limpar(o.porFaixa, faixa) })),
      };
    }),
  };
}
