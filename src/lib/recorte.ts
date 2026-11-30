import type { OpcaoComVotos } from './percentuais';
import type { ResultadoPergunta, ResultadoQuiz } from '../types';

export type Visao = 'geral' | 'genero' | 'idade';
export type Grupo = { chave: string; rotulo: string };
/** ok = há votos | sem-respostas = grupo sem votos | oculto = protegido por privacidade | indisponivel = perfil não coletado */
export type Recorte = { estado: 'ok' | 'sem-respostas' | 'oculto' | 'indisponivel'; opcoes: OpcaoComVotos[]; total: number; rotulo: string };

export const ROTULO_VISAO: Record<Visao, string> = { geral: 'Geral', genero: 'Por gênero', idade: 'Por idade' };
export const GENEROS_PALCO: Grupo[] = [{ chave: 'homem', rotulo: 'Homens' }, { chave: 'mulher', rotulo: 'Mulheres' }];

type Perfil = Pick<ResultadoQuiz, 'coletaPerfil' | 'faixas'>;

export function gruposDaVisao(visao: Visao, dados: Perfil): Grupo[] {
  if (!dados.coletaPerfil) return [];
  if (visao === 'genero') return GENEROS_PALCO;
  if (visao === 'idade') return (dados.faixas ?? []).map((f) => ({ chave: f.chave, rotulo: f.rotulo }));
  return [];
}

/** Geral sempre existe; gênero e idade só quando o questionário coletou perfil. */
export function visoesDisponiveis(dados: Perfil): Visao[] {
  const v: Visao[] = ['geral'];
  if (dados.coletaPerfil) { v.push('genero'); if ((dados.faixas ?? []).length > 0) v.push('idade'); }
  return v;
}

/** Votos da pergunta para a visão e o grupo escolhidos (gênero e faixa nunca se cruzam). */
export function recorte(pergunta: ResultadoPergunta, visao: Visao, chave: string | null, dados: Perfil): Recorte {
  const soma = (opcoes: OpcaoComVotos[]) => opcoes.reduce((s, o) => s + o.votos, 0);
  if (visao === 'geral') {
    const opcoes = pergunta.opcoes.map((o) => ({ opcaoId: o.opcaoId, texto: o.texto, votos: o.votos }));
    const total = soma(opcoes);
    return { estado: total > 0 ? 'ok' : 'sem-respostas', opcoes, total, rotulo: 'Todos os votos' };
  }
  const grupo = gruposDaVisao(visao, dados).find((g) => g.chave === chave);
  const vazio = (estado: Recorte['estado'], rotulo = grupo?.rotulo ?? ''): Recorte => ({ estado, opcoes: pergunta.opcoes.map((o) => ({ opcaoId: o.opcaoId, texto: o.texto, votos: 0 })), total: 0, rotulo });
  if (!dados.coletaPerfil || !grupo) return vazio('indisponivel');
  const ocultos = (visao === 'genero' ? pergunta.gruposOcultos?.genero : pergunta.gruposOcultos?.faixa) ?? [];
  if (ocultos.includes(grupo.chave)) return vazio('oculto');
  const opcoes = pergunta.opcoes.map((o) => {
    const mapa = (visao === 'genero' ? o.porGenero : o.porFaixa) as Record<string, number> | undefined;
    return { opcaoId: o.opcaoId, texto: o.texto, votos: mapa?.[grupo.chave] ?? 0 };
  });
  const total = soma(opcoes);
  return { estado: total > 0 ? 'ok' : 'sem-respostas', opcoes, total, rotulo: grupo.rotulo };
}

export const MENSAGEM_ESTADO: Record<Exclude<Recorte['estado'], 'ok'>, string> = {
  'sem-respostas': 'Sem respostas para este grupo',
  oculto: 'Grupo oculto para proteger o anonimato (poucas respostas)',
  indisponivel: 'Esta perspectiva não tem dados neste questionário',
};
