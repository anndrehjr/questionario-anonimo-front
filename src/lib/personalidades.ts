import type { ResultadoPergunta } from '../types';

export type Retrato = { src: string; alt: string; legenda: string; credito: string; licenca: string; url: string; interpretativa?: boolean };
export type Personalidade = {
  nome: string; resumo: string[]; fontes: { rotulo: string; url: string }[];
  /** Texto de apoio da apresentação: quem foi, o que fez, por que é lembrada. */
  palco: { quem: string; fez: string; porque: string };
  retrato?: Retrato;
};
export type FichaConfig = { chave: string; tema: string; investigamos: string; estudar: string };
export type ConteudoApoio = { slug: string; titulo: string; personalidades: Personalidade[]; fichas: FichaConfig[] };

/** Conteúdo exclusivo da atividade (não altera perguntas nem alternativas no banco). */
export const ATIVIDADE_PERSONALIDADES: ConteudoApoio = {
  slug: 'cultura-indigena-e-personalidades-negras',
  titulo: 'Conheça as personalidades',
  fichas: [
    { chave: 'pratica indigena', tema: 'Práticas indígenas', investigamos: 'Investigamos qual prática indígena mais despertou a curiosidade da turma: pesca, caça ou cultivo.', estudar: 'Como diferentes povos indígenas aprendem e ensinam essas práticas, de geração em geração?' },
    { chave: 'comida indigena', tema: 'Alimentos indígenas', investigamos: 'Investigamos qual comida indígena a turma mais gostaria de comer: tapioca, mandioca ou aipim.', estudar: 'Qual é a diferença entre mandioca e aipim, e como a tapioca é feita?' },
    { chave: 'objetos indigenas', tema: 'Objetos indígenas', investigamos: 'Investigamos qual objeto indígena a turma mais gostaria de ter: colares, pinturas ou vasos de argila.', estudar: 'O que esses objetos significam para os povos que os fazem, e como são feitos?' },
    { chave: 'brincadeiras indigenas', tema: 'Brincadeiras indígenas', investigamos: 'Investigamos de quais brincadeiras indígenas a turma mais gosta: peteca, cabo de guerra ou perna de pau.', estudar: 'Que outras brincadeiras e jogos indígenas existem, e o que cada povo aprende com eles?' },
    { chave: 'personalidades negras', tema: 'Personalidades negras', investigamos: 'Investigamos qual personalidade negra a turma mais gostaria de ser: Zumbi dos Palmares, Machado de Assis ou Ruth de Souza.', estudar: 'O que cada uma dessas pessoas fez pela liberdade, pela literatura e pela arte no Brasil?' },
  ],
  personalidades: [
    {
      nome: 'Zumbi dos Palmares',
      resumo: [
        'Zumbi foi o líder do Quilombo dos Palmares, o mais populoso quilombo da América Latina, na Serra da Barriga, onde hoje fica União dos Palmares (AL). Quilombos eram comunidades formadas por pessoas que fugiam da escravidão no Brasil colonial.',
        'Ele morreu em 20 de novembro de 1695. Por isso essa data é lembrada como o Dia Nacional de Zumbi e da Consciência Negra, e Zumbi é um símbolo da resistência à escravidão e da luta por liberdade.',
      ],
      palco: {
        quem: 'Zumbi foi o líder do Quilombo dos Palmares, o mais populoso quilombo da América Latina, na Serra da Barriga, onde hoje fica União dos Palmares (AL).',
        fez: 'Liderou uma comunidade formada por pessoas que fugiram da escravidão no Brasil colonial.',
        porque: 'Morreu em 20 de novembro de 1695. Essa data é o Dia Nacional de Zumbi e da Consciência Negra, e ele é lembrado como símbolo da resistência à escravidão.',
      },
      retrato: { src: '/personalidades/zumbi.jpg', alt: 'Pintura de Zumbi dos Palmares: homem negro em pé, de camisa rosa e lenço na cabeça, apoiado em uma vara, em meio à mata', legenda: 'Pintura de 1927, uma representação artística. Não é um retrato feito em vida.', credito: 'Antônio Parreiras, "Zumbi" (1927)', licenca: 'Domínio público (Wikimedia Commons)', url: 'https://commons.wikimedia.org/wiki/File:Ant%C3%B4nio_Parreiras_-_Zumbi.jpg', interpretativa: true },
      fontes: [{ rotulo: 'Fundação Cultural Palmares — 20 de novembro', url: 'https://www.gov.br/palmares/pt-br/departamentos/protecao-preservacao-e-articulacao/serra-da-barriga-1/20-de-novembro' }],
    },
    {
      nome: 'Machado de Assis',
      resumo: [
        'Joaquim Maria Machado de Assis nasceu no Rio de Janeiro em 21 de junho de 1839 e morreu na mesma cidade em 29 de setembro de 1908. É um dos maiores escritores do Brasil, autor de romances, contos, poesias e peças de teatro.',
        'Entre suas obras estão os romances Helena, Iaiá Garcia e Memórias póstumas de Brás Cubas, além de contos reunidos em Papéis avulsos. Foi fundador da cadeira nº 23 da Academia Brasileira de Letras e seu primeiro presidente, eleito em 28 de janeiro de 1897.',
      ],
      palco: {
        quem: 'Machado de Assis nasceu no Rio de Janeiro em 1839 e morreu na mesma cidade em 1908. É um dos maiores escritores do Brasil.',
        fez: 'Escreveu romances, contos, poesias e peças de teatro, como Helena, Iaiá Garcia, Memórias póstumas de Brás Cubas e Papéis avulsos.',
        porque: 'Foi fundador da cadeira nº 23 da Academia Brasileira de Letras e seu primeiro presidente, eleito em 28 de janeiro de 1897.',
      },
      retrato: { src: '/personalidades/machado.jpg', alt: 'Fotografia antiga de Machado de Assis: homem de barba e óculos de pincenê, de paletó escuro', legenda: 'Fotografia de cerca de 1890.', credito: 'Marc Ferrez, acervo Instituto Moreira Salles', licenca: 'Domínio público (Wikimedia Commons)', url: 'https://commons.wikimedia.org/wiki/File:Machado_de_Assis_by_Marc_Ferrez_-_Original.jpg' },
      fontes: [{ rotulo: 'Academia Brasileira de Letras — biografia', url: 'https://www.academia.org.br/academicos/machado-de-assis/biografia' }],
    },
    {
      nome: 'Ruth de Souza',
      resumo: [
        'Ruth de Souza foi atriz pioneira no teatro, no cinema e na televisão do Brasil. Começou no Teatro Experimental do Negro (TEN), companhia que formou a primeira geração de atores negros do país.',
        'Em 8 de maio de 1945, na peça O Imperador Jones, tornou-se a primeira atriz negra a se apresentar no palco do Theatro Municipal do Rio de Janeiro. Pelo filme Sinhá Moça (1953), foi indicada ao prêmio de melhor atriz do Festival de Veneza, sendo a primeira atriz brasileira a concorrer a uma premiação internacional de cinema.',
      ],
      palco: {
        quem: 'Ruth de Souza foi uma atriz pioneira no teatro, no cinema e na televisão do Brasil.',
        fez: 'Começou no Teatro Experimental do Negro, que formou a primeira geração de atores negros do país, e atuou no filme Sinhá Moça (1953).',
        porque: 'Em 1945 foi a primeira atriz negra a se apresentar no palco do Theatro Municipal do Rio de Janeiro e, por Sinhá Moça, foi a primeira atriz brasileira a concorrer a um prêmio internacional de cinema.',
      },
      retrato: { src: '/personalidades/ruth.jpg', alt: 'Retrato em preto e branco de Ruth de Souza, de perfil levemente inclinado, com brincos', legenda: 'Retrato de 1968.', credito: 'Autoria desconhecida, Arquivo Nacional (Fundo Correio da Manhã)', licenca: 'Domínio público (Wikimedia Commons)', url: 'https://commons.wikimedia.org/wiki/File:Ruth_de_Souza_(1968).tif' },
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

export function fichaDoConteudo(conteudo: ConteudoApoio | undefined, enunciado: string): FichaConfig | undefined {
  const t = norm(enunciado);
  return conteudo?.fichas.find((f) => t.includes(f.chave));
}
