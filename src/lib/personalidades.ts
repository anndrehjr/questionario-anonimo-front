import type { ResultadoPergunta } from '../types';

export type Personalidade = { nome: string; resumo: string[]; fontes: { rotulo: string; url: string }[] };
export type ConteudoApoio = { slug: string; titulo: string; personalidades: Personalidade[] };

/** Conteúdo exclusivo da atividade (não altera perguntas nem alternativas no banco). */
export const ATIVIDADE_PERSONALIDADES: ConteudoApoio = {
  slug: 'cultura-indigena-e-personalidades-negras',
  titulo: 'Conheça as personalidades',
  personalidades: [
    {
      nome: 'Zumbi dos Palmares',
      resumo: [
        'Zumbi foi o líder do Quilombo dos Palmares, o mais populoso quilombo da América Latina, na Serra da Barriga, onde hoje fica União dos Palmares (AL). Quilombos eram comunidades formadas por pessoas que fugiam da escravidão no Brasil colonial.',
        'Ele morreu em 20 de novembro de 1695. Por isso essa data é lembrada como o Dia Nacional de Zumbi e da Consciência Negra, e Zumbi é um símbolo da resistência à escravidão e da luta por liberdade.',
      ],
      fontes: [{ rotulo: 'Fundação Cultural Palmares — 20 de novembro', url: 'https://www.gov.br/palmares/pt-br/departamentos/protecao-preservacao-e-articulacao/serra-da-barriga-1/20-de-novembro' }],
    },
    {
      nome: 'Machado de Assis',
      resumo: [
        'Joaquim Maria Machado de Assis nasceu no Rio de Janeiro em 21 de junho de 1839 e morreu na mesma cidade em 29 de setembro de 1908. É um dos maiores escritores do Brasil, autor de romances, contos, poesias e peças de teatro.',
        'Entre suas obras estão os romances Helena, Iaiá Garcia e Memórias póstumas de Brás Cubas, além de contos reunidos em Papéis avulsos. Foi fundador da cadeira nº 23 da Academia Brasileira de Letras e seu primeiro presidente, eleito em 28 de janeiro de 1897.',
      ],
      fontes: [{ rotulo: 'Academia Brasileira de Letras — biografia', url: 'https://www.academia.org.br/academicos/machado-de-assis/biografia' }],
    },
    {
      nome: 'Ruth de Souza',
      resumo: [
        'Ruth de Souza foi atriz pioneira no teatro, no cinema e na televisão do Brasil. Começou no Teatro Experimental do Negro (TEN), companhia que formou a primeira geração de atores negros do país.',
        'Em 8 de maio de 1945, na peça O Imperador Jones, tornou-se a primeira atriz negra a se apresentar no palco do Theatro Municipal do Rio de Janeiro. Pelo filme Sinhá Moça (1953), foi indicada ao prêmio de melhor atriz do Festival de Veneza, sendo a primeira atriz brasileira a concorrer a uma premiação internacional de cinema.',
      ],
      fontes: [{ rotulo: 'Arquivo Nacional — Mulheres e o Arquivo: Ruth de Souza', url: 'https://www.gov.br/arquivonacional/pt-br/canais_atendimento/imprensa/copy_of_noticias/serie-mulheres-e-o-arquivo-ruth-de-souza' }],
    },
  ],
};

const CONTEUDOS = [ATIVIDADE_PERSONALIDADES];
export const conteudoDoQuiz = (slug?: string) => CONTEUDOS.find((c) => c.slug === slug);

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** A pergunta das personalidades é a que tem as três como alternativas. */
export function perguntaDoConteudo(conteudo: ConteudoApoio, pergunta: Pick<ResultadoPergunta, 'opcoes'>): boolean {
  const textos = pergunta.opcoes.map((o) => norm(o.texto));
  return conteudo.personalidades.every((p) => textos.includes(norm(p.nome)));
}
