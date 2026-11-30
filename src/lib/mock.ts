import type { Genero, Quiz, ResultadoQuiz } from '../types';

export const quizDemo: Quiz = {
  id: 1, slug: 'ideias-para-a-turma', titulo: 'O que faz uma boa aula?',
  descricao: 'Uma conversa rápida para entender como podemos aprender melhor juntos.', ativo: true, participacoes: 42, criadoEm: '2026-11-18',
  perguntas: [
    { id: 1, ordem: 1, enunciado: 'Qual formato ajuda você a aprender melhor?', opcoes: [{ id: 1, texto: 'Atividades práticas' }, { id: 2, texto: 'Explicações e exemplos' }, { id: 3, texto: 'Projetos em grupo' }, { id: 4, texto: 'Leitura individual' }] },
    { id: 2, ordem: 2, enunciado: 'Quanto tempo de atividade em grupo funciona bem?', opcoes: [{ id: 5, texto: 'Até 15 minutos' }, { id: 6, texto: 'De 15 a 30 minutos' }, { id: 7, texto: 'Mais de 30 minutos' }] },
    { id: 3, ordem: 3, enunciado: 'O que deixa uma aula mais interessante?', opcoes: [{ id: 8, texto: 'Conectar ao dia a dia' }, { id: 9, texto: 'Desafios e jogos' }, { id: 10, texto: 'Debates abertos' }] },
    { id: 4, ordem: 4, enunciado: 'Como prefere compartilhar uma ideia?', opcoes: [{ id: 11, texto: 'Conversando com a turma' }, { id: 12, texto: 'Escrevendo anonimamente' }, { id: 13, texto: 'Em pequenos grupos' }] },
    { id: 5, ordem: 5, enunciado: 'O que podemos fazer para melhorar?', opcoes: [{ id: 14, texto: 'Mais atividades práticas' }, { id: 15, texto: 'Mais tempo para perguntas' }, { id: 16, texto: 'Mais projetos colaborativos' }] },
  ],
};

export const demoResultado: ResultadoQuiz = {
  quizId: 1, titulo: quizDemo.titulo, totalParticipacoes: 42,
  perguntas: [
    { perguntaId: 1, enunciado: quizDemo.perguntas[0].enunciado, totalVotos: 42, opcoes: [{ opcaoId: 1, texto: 'Atividades práticas', votos: 19 }, { opcaoId: 2, texto: 'Explicações e exemplos', votos: 11 }, { opcaoId: 3, texto: 'Projetos em grupo', votos: 9 }, { opcaoId: 4, texto: 'Leitura individual', votos: 3 }] },
    { perguntaId: 2, enunciado: quizDemo.perguntas[1].enunciado, totalVotos: 42, opcoes: [{ opcaoId: 5, texto: 'Até 15 minutos', votos: 8 }, { opcaoId: 6, texto: 'De 15 a 30 minutos', votos: 22 }, { opcaoId: 7, texto: 'Mais de 30 minutos', votos: 12 }] },
    { perguntaId: 3, enunciado: quizDemo.perguntas[2].enunciado, totalVotos: 42, opcoes: [{ opcaoId: 8, texto: 'Conectar ao dia a dia', votos: 18 }, { opcaoId: 9, texto: 'Desafios e jogos', votos: 18 }, { opcaoId: 10, texto: 'Debates abertos', votos: 6 }] },
    { perguntaId: 4, enunciado: quizDemo.perguntas[3].enunciado, totalVotos: 42, opcoes: [{ opcaoId: 11, texto: 'Conversando com a turma', votos: 13 }, { opcaoId: 12, texto: 'Escrevendo anonimamente', votos: 21 }, { opcaoId: 13, texto: 'Em pequenos grupos', votos: 8 }] },
    { perguntaId: 5, enunciado: quizDemo.perguntas[4].enunciado, totalVotos: 42, opcoes: [{ opcaoId: 14, texto: 'Mais atividades práticas', votos: 18 }, { opcaoId: 15, texto: 'Mais tempo para perguntas', votos: 14 }, { opcaoId: 16, texto: 'Mais projetos colaborativos', votos: 10 }] },
  ],
};

export const isMock = import.meta.env.VITE_USE_MOCK === 'true' || (!import.meta.env.VITE_API_URL && import.meta.env.VITE_USE_MOCK !== 'false');

// ---- Atividade fictícia para testes e preview (nenhum dado real). 22 participações: 20 com perfil e 2 antigas sem perfil.
export const quizAtividade: Quiz = {
  id: 2, slug: 'cultura-indigena-e-personalidades-negras', titulo: 'Cultura indígena e personalidades negras (DEMO)', ativo: true, coletaPerfil: true, participacoes: 22, criadoEm: '2026-11-25',
  perguntas: [
    ['Se você aprendesse alguma prática indígena, qual seria?', ['Pesca', 'Caça', 'Cultivo']],
    ['Se você comesse agora uma comida indígena, qual seria?', ['Tapioca', 'Mandioca', 'Aipim']],
    ['Qual desses objetos indígenas você gostaria de ter?', ['Colares', 'Pinturas', 'Vasos de argila']],
    ['Quais dessas brincadeiras indígenas você gosta?', ['Peteca', 'Cabo de guerra', 'Perna de pau']],
    ['Qual destas personalidades negras você gostaria de ser?', ['Zumbi dos Palmares', 'Machado de Assis', 'Ruth de Souza']],
  ].map(([enunciado, textos], i) => ({ id: 101 + i, ordem: i + 1, enunciado: enunciado as string, opcoes: (textos as string[]).map((texto, j) => ({ id: 1000 + i * 10 + j, texto })) })),
};
const PERFIS: [Genero, string][] = [
  ['homem', 'ate10'], ['homem', 'ate10'], ['mulher', 'ate10'],
  ['homem', '11-12'], ['homem', '11-12'], ['homem', '11-12'], ['mulher', '11-12'], ['mulher', '11-12'], ['mulher', '11-12'],
  ['homem', '13-14'], ['homem', '13-14'], ['homem', '13-14'], ['homem', '13-14'], ['mulher', '13-14'], ['mulher', '13-14'], ['mulher', '13-14'], ['mulher', '13-14'],
  ['homem', '15-17'], ['mulher', '15-17'], ['mulher', '15-17'],
];
const CONTAGENS = [[12, 4, 6], [8, 8, 6], [11, 7, 4], [9, 7, 6], [10, 7, 5]];
function sequencia(contagens: number[], semente: number): number[] {
  const lista = contagens.flatMap((n, i) => Array<number>(n).fill(i));
  let x = semente;
  for (let i = lista.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) & 0x7fffffff; const j = x % (i + 1); [lista[i], lista[j]] = [lista[j], lista[i]]; }
  return lista;
}
export const resultadoAtividade: ResultadoQuiz = {
  quizId: 2, titulo: quizAtividade.titulo, totalParticipacoes: 22, coletaPerfil: true,
  faixas: [{ chave: 'ate10', rotulo: 'Até 10 anos' }, { chave: '11-12', rotulo: '11 a 12 anos' }, { chave: '13-14', rotulo: '13 a 14 anos' }, { chave: '15-17', rotulo: '15 a 17 anos' }, { chave: '18+', rotulo: '18 anos ou mais' }],
  perguntas: quizAtividade.perguntas.map((p, qi) => {
    const escolhas = sequencia(CONTAGENS[qi], 7 + qi);
    const opcoes = p.opcoes.map((o, oi) => {
      const porGenero: Partial<Record<Genero, number>> = {}; const porFaixa: Record<string, number> = {};
      escolhas.forEach((e, pessoa) => { if (e !== oi || pessoa >= PERFIS.length) return; const [g, f] = PERFIS[pessoa]; porGenero[g] = (porGenero[g] ?? 0) + 1; porFaixa[f] = (porFaixa[f] ?? 0) + 1; });
      return { opcaoId: o.id, texto: o.texto, votos: escolhas.filter((e) => e === oi).length, porGenero, porFaixa };
    });
    return { perguntaId: p.id, enunciado: p.enunciado, totalVotos: 22, opcoes };
  }),
};
