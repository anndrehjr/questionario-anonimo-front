import { ExternalLink } from 'lucide-react';
import type { ConteudoApoio } from '../lib/personalidades';
import './conclusao.css';

/** Biografias da atividade. `recolhivel` usa o painel do professor (aberto sob demanda). */
export function Personalidades({ conteudo, recolhivel = false }: { conteudo: ConteudoApoio; recolhivel?: boolean }) {
  const corpo = <div className="pers-lista">{conteudo.personalidades.map((p) => <article className="pers-card" key={p.nome}>
    <h3>{p.nome}</h3>
    {p.resumo.map((t) => <p key={t}>{t}</p>)}
    <ul className="pers-fontes" aria-label={`Fontes sobre ${p.nome}`}>{p.fontes.map((f) => <li key={f.url}>
      <a href={f.url} target="_blank" rel="noopener noreferrer">{f.rotulo}<ExternalLink size={12} aria-hidden="true"/><span className="sr-only"> (abre em nova aba)</span></a></li>)}</ul>
  </article>)}</div>;
  if (recolhivel) return <details className="pers pers-recolhivel"><summary>{conteudo.titulo}: quem foram e por que são lembradas</summary>{corpo}</details>;
  return <section className="pers" aria-labelledby="pers-titulo"><h2 id="pers-titulo">{conteudo.titulo}</h2>
    <p className="pers-intro">Você respondeu sobre estas três pessoas. Veja quem foram e por que suas histórias são lembradas.</p>{corpo}</section>;
}
