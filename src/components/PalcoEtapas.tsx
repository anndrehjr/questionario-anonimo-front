import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PalcoDetalhe } from './PalcoDetalhe';
import { resumirPergunta } from '../lib/conclusao';
import { construirFicha } from '../lib/ficha';
import type { ConteudoApoio, Personalidade } from '../lib/personalidades';
import { ROTULO_VISAO, type Grupo, type Visao } from '../lib/recorte';
import type { ResultadoQuiz } from '../types';

/** Escolha da perspectiva do gráfico: Geral / Por gênero / Por idade e, depois, o grupo. */
export function PalcoVisoes({ visoes, visao, grupos, grupo, onVisao, onGrupo }: { visoes: Visao[]; visao: Visao; grupos: Grupo[]; grupo: string | null; onVisao: (v: Visao) => void; onGrupo: (g: string) => void }) {
  if (visoes.length < 2) return null;
  return <div className="palco-visoes">
    <div className="palco-segmento" role="group" aria-label="Perspectiva do gráfico">
      {visoes.map((v) => <button key={v} type="button" aria-pressed={visao === v} onClick={() => onVisao(v)}>{ROTULO_VISAO[v]}</button>)}
    </div>
    {visao !== 'geral' && <div className="palco-segmento grupos" role="group" aria-label={visao === 'genero' ? 'Grupo de gênero' : 'Faixa etária'}>
      {grupos.map((g) => <button key={g.chave} type="button" aria-pressed={grupo === g.chave} onClick={() => onGrupo(g.chave)}>{g.rotulo}</button>)}
    </div>}
  </div>;
}

/** Galeria das personalidades: três cartões; cada um abre um detalhe ampliado. */
export function GaleriaPersonalidades({ conteudo }: { conteudo: ConteudoApoio }) {
  const [aberta, setAberta] = useState<Personalidade | null>(null);
  const [origem, setOrigem] = useState<HTMLElement | null>(null);
  return <section className="presentation-slide palco-etapa" aria-labelledby="palco-galeria-titulo">
    <span className="presentation-eyebrow">PERGUNTA 05 · PERSONALIDADES</span>
    <h1 id="palco-galeria-titulo">Conheça as personalidades</h1>
    <p className="palco-dica">Toque ou clique em uma imagem para conhecer a história.</p>
    <div className="galeria-grade">{conteudo.personalidades.map((p) => <button key={p.nome} type="button" className="galeria-card" onClick={(e) => { setOrigem(e.currentTarget); setAberta(p); }}>
      {p.retrato ? <img src={p.retrato.src} alt={p.retrato.alt} loading="lazy"/> : <span className="galeria-sem-foto" aria-hidden="true">{p.nome.charAt(0)}</span>}
      <span className="galeria-nome">{p.nome}</span>
    </button>)}</div>
    {aberta && <PalcoDetalhe titulo={aberta.nome} larga onClose={() => setAberta(null)} retorno={origem}>
      <div className="perso-corpo">
        {aberta.retrato && <figure className="perso-figura"><img src={aberta.retrato.src} alt={aberta.retrato.alt}/>
          <figcaption>{aberta.retrato.interpretativa && <b>Ilustração (retrato interpretativo). </b>}{aberta.retrato.legenda}<br/>
            Crédito: <a href={aberta.retrato.url} target="_blank" rel="noopener noreferrer">{aberta.retrato.credito}<ExternalLink size={12} aria-hidden="true"/></a>. {aberta.retrato.licenca}.</figcaption></figure>}
        <div className="perso-texto"><h2>{aberta.nome}</h2>
          <h3>Quem foi?</h3><p>{aberta.palco.quem}</p>
          <h3>O que fez?</h3><p>{aberta.palco.fez}</p>
          <h3>Por que é lembrada?</h3><p>{aberta.palco.porque}</p>
          <p className="perso-fonte">Fonte: {aberta.fontes.map((f) => <a key={f.url} href={f.url} target="_blank" rel="noopener noreferrer">{f.rotulo}<ExternalLink size={12} aria-hidden="true"/></a>)}</p></div>
      </div>
    </PalcoDetalhe>}
  </section>;
}

/** Conclusão interativa: cinco cartões (um por pergunta) e uma ficha ampliada por pergunta. */
export function ConclusaoFichas({ dados, apoio }: { dados: ResultadoQuiz; apoio?: ConteudoApoio }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const [origem, setOrigem] = useState<HTMLElement | null>(null);
  const fichas = dados.perguntas.map((p, i) => construirFicha(resumirPergunta(p, dados), i + 1, apoio));
  const f = aberta === null ? null : fichas[aberta];
  return <section className="presentation-slide palco-etapa palco-centro" aria-labelledby="palco-concl-titulo">
    <span className="presentation-eyebrow">CONCLUSÃO · RESULTADOS AO VIVO</span>
    <h1 id="palco-concl-titulo">Conclusão</h1>
    <p className="palco-dica">Escolha uma questão para comentar o que as respostas mostraram.</p>
    <div className="ficha-grade">{fichas.map((x, i) => <button key={i} type="button" className="ficha-card" onClick={(e) => { setOrigem(e.currentTarget); setAberta(i); }}>
      <span className="ficha-num">Questão {x.numero}</span><span className="ficha-tema">{x.tema}</span></button>)}</div>
    {f && <PalcoDetalhe titulo={`Questão ${f.numero}: ${f.tema}`} onClose={() => setAberta(null)} retorno={origem}>
      <div className="ficha-corpo"><span className="ficha-num">Questão {f.numero}</span><h2>{f.tema}</h2>
        <h3>O que investigamos</h3><p>{f.investigamos}</p>
        <h3>O que as respostas mostraram</h3><p>{f.mostrou}</p>
        {f.comparacoes.map((c) => <p key={c}>{c}</p>)}
        {f.grupos.length > 0 && <details className="ficha-grupos"><summary>Ver cada grupo</summary>
          {f.grupos.map((g) => <div key={g.titulo}><h4>{g.titulo}</h4><ul>{g.linhas.map((l) => <li key={l.rotulo}><b>{l.rotulo}:</b> {l.texto}</li>)}</ul></div>)}</details>}
        <h3>O que podemos estudar a partir daqui</h3><p>{f.estudar}</p></div>
    </PalcoDetalhe>}
  </section>;
}

export function Agradecimento() {
  return <section className="presentation-title-slide palco-obrigado" aria-labelledby="palco-obrigado-titulo">
    <h1 id="palco-obrigado-titulo">Obrigado pela participação!</h1>
    <p>Nosso grupo agradece a todos que responderam ao questionário e acompanharam a apresentação. Foi muito bom compartilhar com vocês o que descobrimos juntos.</p>
  </section>;
}
