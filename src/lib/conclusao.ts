import type { OpcaoComVotos } from './percentuais';
import { MIN_GRUPO } from './privacidade';
import type { ResultadoPergunta, ResultadoQuiz } from '../types';

export type Lideranca = {
  total: number; votos: number; empate: boolean;
  /** 'maioria' = mais de 50% | 'metade' = exatamente 50% | 'mais' = lidera com 50% ou menos */
  tipo: 'maioria' | 'metade' | 'mais';
  opcoes: { opcaoId: number; texto: string; votos: number; percentual: number }[];
};
export type GrupoResumo = { chave: string; rotulo: string; total: number; oculto: boolean; lideranca: Lideranca | null; frase: string };
export type ResumoPergunta = {
  perguntaId: number; enunciado: string; total: number; lideranca: Lideranca | null; frase: string;
  mediaVotos: number | null; textoMedia: string;
  generos: GrupoResumo[]; faixas: GrupoResumo[]; mostrarPerfil: boolean; notaPerfil: string;
};

const SEM_RESPOSTAS = 'Ainda não há respostas.';

function juntar(nomes: string[]) {
  return nomes.length <= 1 ? nomes.join('') : nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1];
}
const votosTxt = (n: number) => (n === 1 ? '1 voto' : n + ' votos');

/** Moda: alternativa(s) com mais votos, mantendo empates. Sem votos não há moda (null). */
export function lideranca(opcoes: OpcaoComVotos[]): Lideranca | null {
  const total = opcoes.reduce((s, o) => s + o.votos, 0);
  if (total === 0) return null;
  const maior = Math.max(...opcoes.map((o) => o.votos));
  // Percentual arredondado direto (votos iguais => percentual igual, o que garante empate coerente).
  const lideres = opcoes.filter((o) => o.votos === maior).map((o) => ({ opcaoId: o.opcaoId, texto: o.texto, votos: o.votos, percentual: Math.round((o.votos / total) * 100) }));
  const tipo = maior * 2 > total ? 'maioria' : maior * 2 === total ? 'metade' : 'mais';
  return { total, votos: maior, empate: lideres.length > 1, tipo, opcoes: lideres };
}

export function fraseLideranca(l: Lideranca | null): string {
  if (!l) return SEM_RESPOSTAS;
  const nomes = juntar(l.opcoes.map((o) => o.texto));
  if (l.empate) {
    const pcts = [...new Set(l.opcoes.map((o) => o.percentual))];
    const pctTxt = pcts.length === 1 ? ` (${pcts[0]}% cada)` : '';
    return `${nomes} empataram na liderança, com ${votosTxt(l.votos)} cada, de ${l.total}${pctTxt}.`;
  }
  const p = l.opcoes[0].percentual;
  const base = `${l.votos} de ${l.total} ${l.total === 1 ? 'voto' : 'votos'} (${p}%)`;
  if (l.tipo === 'maioria') return `${nomes} foi a escolha da maioria: ${base}.`;
  if (l.tipo === 'metade') return `${nomes} recebeu metade dos votos: ${base}.`;
  return `${nomes} foi a mais escolhida, com ${base}.`;
}

function resumoGrupo(chave: string, rotulo: string, pergunta: ResultadoPergunta, campo: 'porGenero' | 'porFaixa', ocultos: string[]): GrupoResumo {
  const opcoes = pergunta.opcoes.map((o) => ({ opcaoId: o.opcaoId, texto: o.texto, votos: (o[campo] as Record<string, number> | undefined)?.[chave] ?? 0 }));
  const total = opcoes.reduce((s, o) => s + o.votos, 0);
  if (ocultos.includes(chave)) return { chave, rotulo, total: 0, oculto: true, lideranca: null, frase: 'Oculto para proteger o anonimato (grupo com poucas respostas).' };
  const l = lideranca(opcoes);
  return { chave, rotulo, total, oculto: false, lideranca: l, frase: l ? fraseLideranca(l) : 'Sem respostas neste grupo.' };
}

export function resumirPergunta(p: ResultadoPergunta, quiz: Pick<ResultadoQuiz, 'coletaPerfil' | 'faixas'>): ResumoPergunta {
  const total = p.opcoes.reduce((s, o) => s + o.votos, 0);
  const l = lideranca(p.opcoes);
  const mediaVotos = total > 0 && p.opcoes.length > 0 ? total / p.opcoes.length : null;
  const mostrarPerfil = !!quiz.coletaPerfil && total > 0;
  const ocG = p.gruposOcultos?.genero ?? []; const ocF = p.gruposOcultos?.faixa ?? [];
  const generos = mostrarPerfil ? [resumoGrupo('homem', 'Homens', p, 'porGenero', ocG), resumoGrupo('mulher', 'Mulheres', p, 'porGenero', ocG)] : [];
  const faixas = mostrarPerfil ? (quiz.faixas ?? []).map((f) => resumoGrupo(f.chave, f.rotulo, p, 'porFaixa', ocF)) : [];
  let notaPerfil = '';
  if (mostrarPerfil) {
    const visivel = generos.reduce((s, g) => s + g.total, 0);
    if (ocG.length > 0 || ocF.length > 0) notaPerfil = 'Alguns grupos ficam ocultos para proteger o anonimato. As respostas ocultas e as sem perfil entram só no total da turma.';
    else if (visivel < total) notaPerfil = `${total - visivel} ${total - visivel === 1 ? 'resposta' : 'respostas'} sem perfil (anteriores à coleta de idade e gênero) entram só no total da turma. Os recortes usam apenas ${visivel} ${visivel === 1 ? 'resposta' : 'respostas'}.`;
  }
  return {
    perguntaId: p.perguntaId, enunciado: p.enunciado, total, lideranca: l, frase: fraseLideranca(l),
    mediaVotos, textoMedia: mediaVotos === null ? SEM_RESPOSTAS : `${mediaVotos.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} votos por alternativa`,
    generos, faixas, mostrarPerfil, notaPerfil,
  };
}

export const resumirQuiz = (dados: ResultadoQuiz) => dados.perguntas.map((p) => resumirPergunta(p, dados));

export const LIMITES_DA_LEITURA = [
  'Estes números descrevem apenas a turma que respondeu; não permitem falar de outras turmas nem de causas.',
  'As alternativas são categorias sem ordem: por isso a moda (a mais escolhida) é a medida que faz sentido. Não calculamos média nem mediana das alternativas.',
  'O sistema guarda faixa etária, não a idade exata. Por isso não há idade média nem mediana exata.',
  ...(MIN_GRUPO > 1 ? ['Grupos com menos de ' + MIN_GRUPO + ' respostas na pergunta ficam ocultos, para ninguém ser reconhecido.'] : []),
];
