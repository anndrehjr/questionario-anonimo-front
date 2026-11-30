import { LIMITES_DA_LEITURA, resumirQuiz, type GrupoResumo, type ResumoPergunta } from '../lib/conclusao';
import type { ResultadoQuiz } from '../types';
import './conclusao.css';

function Grupos({ titulo, grupos }: { titulo: string; grupos: GrupoResumo[] }) {
  if (grupos.length === 0) return null;
  return <div className="concl-grupos"><h4>{titulo}</h4><ul>{grupos.map((g) => <li key={g.chave} className={g.oculto ? 'oculto' : ''}>
    <b>{g.rotulo}</b>{!g.oculto && g.total > 0 && <small> ({g.total} {g.total === 1 ? 'resposta' : 'respostas'})</small>}<span>{g.frase}</span></li>)}</ul></div>;
}

function Pergunta({ r, numero }: { r: ResumoPergunta; numero: number }) {
  const moda = r.lideranca ? r.lideranca.opcoes.map((o) => o.texto).join(' e ') : null;
  return <article className="concl-card">
    <h3><span>{String(numero).padStart(2, '0')}</span>{r.enunciado}</h3>
    {r.total === 0 ? <p className="concl-vazio">Ainda não há respostas.</p> : <>
      <p className="concl-frase"><b>Todos os votos.</b> {r.frase}</p>
      <p className="concl-moda"><b>Moda — a alternativa mais escolhida:</b> {moda}{r.lideranca?.empate ? ' (empate)' : ''}</p>
      <p className="concl-media">Média de votos por alternativa: {r.textoMedia}</p>
      {r.mostrarPerfil && <details className="concl-detalhes"><summary>Ver por gênero e faixa etária</summary>
        <Grupos titulo="Por gênero" grupos={r.generos}/><Grupos titulo="Por faixa etária" grupos={r.faixas}/>
        {r.notaPerfil && <p className="concl-nota">{r.notaPerfil}</p>}</details>}
    </>}
  </article>;
}

/** Conclusão: mesma fonte de dados (e mesmos cálculos) para o painel e para o último slide. */
export function ConclusaoView({ dados, slide = false }: { dados: ResultadoQuiz; slide?: boolean }) {
  const resumos = resumirQuiz(dados);
  return <section className={'concl' + (slide ? ' concl-slide' : '')} aria-labelledby="concl-titulo">
    <h2 id="concl-titulo">Conclusão</h2>
    <p className="concl-intro">O que mais foi escolhido em cada pergunta{dados.coletaPerfil ? ' e como isso variou por gênero e faixa etária' : ''}.</p>
    <div className="concl-lista">{resumos.map((r, i) => <Pergunta key={r.perguntaId} r={r} numero={i + 1}/>)}</div>
    <div className="concl-apoio"><h3>Como ler estes números</h3>
      <p><b>Moda</b> é a alternativa mais escolhida. Exemplo didático (não é resultado real): se 8 pessoas escolheram Peteca, 4 escolheram Cabo de guerra e 3 escolheram Perna de pau, a moda foi Peteca.</p>
      <p><b>Média de votos por alternativa</b> é o total de votos da pergunta dividido pelo número de alternativas (inclusive as sem voto). Ela descreve como os votos se espalharam, não a escolha típica do grupo.</p>
      <ul>{LIMITES_DA_LEITURA.map((t) => <li key={t}>{t}</li>)}</ul></div>
  </section>;
}
