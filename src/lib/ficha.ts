import { type GrupoResumo, type ResumoPergunta } from './conclusao';
import { fichaDoConteudo, type ConteudoApoio } from './personalidades';

export type Ficha = {
  numero: number; tema: string; enunciado: string;
  investigamos: string; mostrou: string; comparacoes: string[]; grupos: { titulo: string; linhas: { rotulo: string; texto: string }[] }[]; estudar: string;
};

const nomes = (g: GrupoResumo) => (g.lideranca ? g.lideranca.opcoes.map((o) => o.texto).join(' e ') : '');
const chaveLider = (g: GrupoResumo) => (g.lideranca ? g.lideranca.opcoes.map((o) => o.opcaoId).sort().join('-') : '');

function linhaGrupo(g: GrupoResumo): string {
  if (g.oculto) return 'oculto para proteger o anonimato';
  if (!g.lideranca) return 'sem respostas';
  return g.lideranca.empate ? `empate entre ${nomes(g)}` : nomes(g);
}

/** Frase curta comparando grupos com dados. Só descreve a liderança; não atribui causas. */
export function compararGrupos(grupos: GrupoResumo[], plural: string, todos: string): string {
  const visiveis = grupos.filter((g) => !g.oculto && g.lideranca);
  if (visiveis.length < 2) return '';
  const iguais = visiveis.every((g) => chaveLider(g) === chaveLider(visiveis[0]));
  const algumEmpate = visiveis.some((g) => g.lideranca!.empate);
  if (iguais) return `${todos}, ${algumEmpate ? 'a liderança foi a mesma (' + nomes(visiveis[0]) + ', com empate)' : nomes(visiveis[0]) + ' foi a mais escolhida'}.`;
  return `A liderança muda entre ${plural}: ${visiveis.map((g) => `${g.rotulo} — ${linhaGrupo(g)}`).join('; ')}.`;
}

export function construirFicha(r: ResumoPergunta, numero: number, apoio?: ConteudoApoio): Ficha {
  const cfg = fichaDoConteudo(apoio, r.enunciado);
  const comparacoes = r.mostrarPerfil ? [
    compararGrupos(r.generos, 'homens e mulheres', 'Entre homens e mulheres'),
    compararGrupos(r.faixas, 'as faixas etárias', 'Em todas as faixas etárias com dados'),
  ].filter(Boolean) : [];
  const mostrou = r.total === 0 ? 'Ainda não há respostas para esta pergunta.' : 'Na visão geral: ' + r.frase;
  const grupos = r.mostrarPerfil ? [
    { titulo: 'Por gênero', linhas: r.generos.map((g) => ({ rotulo: g.rotulo, texto: linhaGrupo(g) })) },
    { titulo: 'Por faixa etária', linhas: r.faixas.map((g) => ({ rotulo: g.rotulo, texto: linhaGrupo(g) })) },
  ] : [];
  return {
    numero, tema: cfg?.tema ?? `Questão ${numero}`, enunciado: r.enunciado,
    investigamos: cfg?.investigamos ?? `Investigamos: ${r.enunciado}`, mostrou, comparacoes, grupos,
    estudar: cfg?.estudar ?? 'Que novas perguntas esse resultado deixa para o grupo pesquisar?',
  };
}
