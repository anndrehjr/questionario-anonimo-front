import { calcularPercentuais } from './percentuais';
import type { ResultadoQuiz } from '../types';

export function baixarArquivo(nome: string, conteudo: string, tipo: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  link.download = nome;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function baixarResultados(resultado: ResultadoQuiz, slug: string) {
  const faixas = resultado.coletaPerfil ? resultado.faixas ?? [] : [];
  // Grupos ocultos por privacidade saem como "oculto" (nunca 0), igual à tela.
  const cel = (n: number | undefined, chave: string, ocultos?: string[]) => ocultos?.includes(chave) ? 'oculto' : String(n ?? 0);
  const extra = (o: { porGenero?: { homem?: number; mulher?: number }; porFaixa?: Record<string, number> }, p: { gruposOcultos?: { genero: string[]; faixa: string[] } }) =>
    faixas.length ? [cel(o.porGenero?.homem, 'homem', p.gruposOcultos?.genero), cel(o.porGenero?.mulher, 'mulher', p.gruposOcultos?.genero), ...faixas.map(f => cel(o.porFaixa?.[f.chave], f.chave, p.gruposOcultos?.faixa))] : [];
  const linhas = [
    ['Questionário', 'Pergunta', 'Alternativa', 'Votos', 'Percentual', ...(faixas.length ? ['Homem', 'Mulher', ...faixas.map(f => f.rotulo)] : [])],
    ...resultado.perguntas.flatMap(p => calcularPercentuais(p.opcoes).map(o =>
      [resultado.titulo, p.enunciado, o.texto, String(o.votos), o.percentual + '%', ...extra(o, p)])),
  ];
  const citar = (valor: string) => '"' + (/^\s*[=+@-]/.test(valor) ? "'" : '') + valor.replaceAll('"', '""') + '"';
  const csv = linhas.map(linha => linha.map(citar).join(';')).join('\r\n');
  baixarArquivo('resultados-' + slug + '.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
}

