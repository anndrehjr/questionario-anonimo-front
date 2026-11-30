import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Expand, Minimize, QrCode, X } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { QRCodeSVG } from 'qrcode.react';
import { BackLink, PanelLoading } from '../components/layouts';
import { Agradecimento, ConclusaoFichas, GaleriaPersonalidades, PalcoVisoes } from '../components/PalcoEtapas';
import { obterResultados, listarQuizzes } from '../lib/api';
import { CORES_GRAFICO } from '../lib/cores';
import { fraseLideranca, lideranca } from '../lib/conclusao';
import { calcularPercentuais } from '../lib/percentuais';
import { conteudoDoQuiz } from '../lib/personalidades';
import { MENSAGEM_ESTADO, gruposDaVisao, recorte, visoesDisponiveis, type Visao } from '../lib/recorte';
import { ThemeToggle } from '../components/ThemeToggle';
import { entrarTelaCheia, sairTelaCheia, telaCheiaDisponivel, useTelaCheia } from '../lib/telaCheia';
import { useTema } from '../lib/tema';
import '../components/palco.css';

type Etapa = { tipo: 'titulo' } | { tipo: 'pergunta'; indice: number } | { tipo: 'galeria' } | { tipo: 'conclusao' } | { tipo: 'obrigado' };
const reduzMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const detalheAberto = () => !!document.querySelector('[role="dialog"][aria-modal="true"]');
const interativo = (alvo: EventTarget | null) => alvo instanceof HTMLElement && !!alvo.closest('button,a,summary,input,select,textarea,[role="dialog"]');

export default function PresentationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const quizId = Number(id);
  const [indice, setIndice] = useState(0);
  const [qr, setQr] = useState(true);
  const claro = useTema() === 'light';
  const telaCheia = useTelaCheia();
  const [controles, setControles] = useState(true);
  const [visao, setVisao] = useState<Visao>('geral');
  const [grupo, setGrupo] = useState<string | null>(null);
  const result = useQuery({ queryKey: ['resultados', quizId], queryFn: () => obterResultados(quizId), refetchInterval: 5000 });
  const quizzes = useQuery({ queryKey: ['quizzes'], queryFn: listarQuizzes });
  const quiz = quizzes.data?.find((q) => q.id === quizId);
  const dados = result.data;
  const apoio = conteudoDoQuiz(quiz?.slug);

  const etapas = useMemo<Etapa[]>(() => {
    const n = dados?.perguntas.length ?? 0;
    return [{ tipo: 'titulo' }, ...Array.from({ length: n }, (_, i): Etapa => ({ tipo: 'pergunta', indice: i })),
      ...(apoio && n > 0 ? [{ tipo: 'galeria' } as Etapa] : []), { tipo: 'conclusao' }, { tipo: 'obrigado' }];
  }, [dados?.perguntas.length, apoio]);
  const total = etapas.length;
  const totalRef = useRef(total); totalRef.current = total;
  const avancar = () => setIndice((v) => Math.min(v + 1, totalRef.current - 1));
  const voltar = () => setIndice((v) => Math.max(0, v - 1));
  const alternarTelaCheia = () => { if (document.fullscreenElement) void sairTelaCheia(); else void entrarTelaCheia(); };

  useEffect(() => {
    let timeout = 0;
    const mover = () => { setControles(true); window.clearTimeout(timeout); timeout = window.setTimeout(() => setControles(false), 3000); };
    const tecla = (e: KeyboardEvent) => {
      if (detalheAberto()) return; // o detalhe ampliado cuida das próprias teclas (Esc fecha só ele)
      if (e.key === 'Escape') { if (document.fullscreenElement) void sairTelaCheia(); else navigate(`/admin/quizzes/${quizId}/resultados`); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); avancar(); }
      else if (e.key === ' ' && !interativo(e.target)) { e.preventDefault(); avancar(); } // espaço só avança fora de botões
      else if (e.key === 'ArrowLeft') voltar();
      else if (e.key.toLowerCase() === 'f') alternarTelaCheia();
      else if (e.key.toLowerCase() === 'q') setQr((v) => !v);
    };
    window.addEventListener('mousemove', mover); window.addEventListener('keydown', tecla);
    return () => { window.clearTimeout(timeout); window.removeEventListener('mousemove', mover); window.removeEventListener('keydown', tecla); };
  }, [navigate, quizId]);

  if (result.isPending || quizzes.isPending) return <PanelLoading text="Carregando apresentação…" />;
  if (!dados || !quiz) return <section className="panel-surface collection-empty"><h2>Apresentação indisponível</h2><BackLink /></section>;

  const etapa = etapas[Math.min(indice, total - 1)];
  const nPerg = dados.perguntas.length;
  const visoes = visoesDisponiveis(dados);
  const escolher = (v: Visao) => { setVisao(v); setGrupo(gruposDaVisao(v, dados)[0]?.chave ?? null); };
  const rotuloEtapa = etapa.tipo === 'titulo' ? 'Início' : etapa.tipo === 'pergunta' ? `${etapa.indice + 1} / ${nPerg}` : etapa.tipo === 'galeria' ? 'Personalidades' : etapa.tipo === 'conclusao' ? 'Conclusão' : 'Agradecimento';

  // Função (não componente) para o gráfico não remontar a cada atualização de 5 s.
  function renderPergunta(i: number) {
    const pergunta = dados!.perguntas[i];
    // Perspectiva mantida ao avançar; se o grupo não existe mais, volta ao primeiro disponível.
    const visaoAtiva: Visao = visoes.includes(visao) ? visao : 'geral';
    const grupos = gruposDaVisao(visaoAtiva, dados!);
    const grupoAtivo = grupos.find((g) => g.chave === grupo)?.chave ?? grupos[0]?.chave ?? null;
    const r = recorte(pergunta, visaoAtiva, grupoAtivo, dados!);
    const opcoes = calcularPercentuais(r.opcoes);
    const lider = r.estado === 'ok' ? lideranca(r.opcoes) : null;
    const eLider = (opcaoId: number) => !!lider?.opcoes.some((o) => o.opcaoId === opcaoId);
    return <section className="presentation-slide palco-pergunta" key={i}>
      <span className="presentation-eyebrow">PERGUNTA {String(i + 1).padStart(2, '0')} · RESULTADOS AO VIVO</span>
      <h1>{pergunta.enunciado}</h1>
      <PalcoVisoes visoes={visoes} visao={visaoAtiva} grupos={grupos} grupo={grupoAtivo} onVisao={escolher} onGrupo={setGrupo} />
      <p className="palco-selecao" aria-live="polite">
        {visaoAtiva === 'geral' ? 'Mostrando: todos os votos' : `Mostrando: ${r.rotulo}`}{r.estado === 'ok' && ` · ${r.total} ${r.total === 1 ? 'voto' : 'votos'}`}
        {lider && <b className="palco-lider"> · {lider.empate ? 'Empate.' : fraseLideranca(lider)}</b>}
        {lider?.empate && <span> {fraseLideranca(lider)}</span>}
      </p>
      {r.estado !== 'ok' ? <p className="presentation-empty" role="status">{r.estado === 'sem-respostas' && visaoAtiva === 'geral' ? 'Ainda sem respostas' : MENSAGEM_ESTADO[r.estado]}</p> :
        <div className="presentation-data">
          <div className="presentation-chart"><ResponsiveContainer width="100%" height="100%"><PieChart>
            <Pie data={opcoes} dataKey="votos" nameKey="texto" outerRadius="60%" label={({ percent }) => percent && percent >= .05 ? `${Math.round(percent * 100)}%` : ''} labelLine={false} stroke="none" isAnimationActive={!reduzMovimento()} animationBegin={0} animationDuration={500}>
              {opcoes.map((o, k) => <Cell key={o.opcaoId} fill={CORES_GRAFICO[k % CORES_GRAFICO.length]} />)}</Pie>
            <Tooltip formatter={(value, name) => [`${value} votos (${((Number(value) / r.total) * 100).toFixed(0)}%)`, name]} /></PieChart></ResponsiveContainer></div>
          <div className="presentation-legend">{opcoes.map((o, k) => <div className={`presentation-option ${eLider(o.opcaoId) ? 'winner' : ''}`} key={o.opcaoId}>
            <span className="presentation-swatch" style={{ background: CORES_GRAFICO[k % CORES_GRAFICO.length] }} /><span>{o.texto}{eLider(o.opcaoId) && <b className="presentation-winner">{lider?.empate ? 'EMPATE' : 'MAIS VOTADA'}</b>}</span>
            <strong>{o.percentual}% <em>{o.votos} {o.votos === 1 ? 'voto' : 'votos'}</em></strong>
            <span className="presentation-bar" aria-hidden="true"><i style={{ width: o.percentual + '%', background: CORES_GRAFICO[k % CORES_GRAFICO.length] }} /></span></div>)}</div>
        </div>}
      <span className="presentation-footer">Pergunta {i + 1} de {nPerg} <i /> {dados!.totalParticipacoes} participações</span>
    </section>;
  }

  return <section className={`presentation ${claro ? 'light' : ''} ${controles ? 'show-controls' : ''} ${telaCheia ? '' : 'fora-da-tela-cheia'}`}>
    <div className="presentation-top"><Link to={`/admin/quizzes/${quizId}/resultados`} aria-label="Sair da apresentação"><X size={19} /> <span>Sair da apresentação</span></Link>
      <div><ThemeToggle className="presentation-tema" />
        <button aria-label="Alternar QR Code" aria-pressed={qr} onClick={() => setQr(!qr)}><QrCode size={18} /></button>
        {telaCheiaDisponivel() && <button className="palco-tela-cheia" onClick={alternarTelaCheia}>{telaCheia ? <Minimize size={18} aria-hidden="true" /> : <Expand size={18} aria-hidden="true" />}<span>{telaCheia ? 'Sair da tela cheia' : 'Entrar em tela cheia'}</span></button>}</div></div>
    {etapa.tipo === 'titulo' ? <section className="presentation-title-slide"><span className="presentation-eyebrow">QUESTIONÁRIO · RESPOSTAS SEM NOME</span><h1>{dados.titulo ?? quiz.titulo ?? 'Resultados'}</h1>
      {qr && <><p>Escaneie o código para compartilhar sua opinião.</p><div className="presentation-qr"><QRCodeSVG value={`${window.location.origin}/q/${quiz.slug}`} size={228} includeMargin /></div><span className="presentation-url">{window.location.origin}/q/{quiz.slug}</span></>}</section>
      : etapa.tipo === 'pergunta' ? renderPergunta(etapa.indice)
      : etapa.tipo === 'galeria' && apoio ? <GaleriaPersonalidades conteudo={apoio} />
      : etapa.tipo === 'conclusao' ? <ConclusaoFichas dados={dados} apoio={apoio} />
      : <Agradecimento />}
    <div className="presentation-controls"><button className="palco-nav" onClick={voltar} disabled={indice === 0}><ArrowLeft size={22} aria-hidden="true" /><span>Anterior</span></button>
      <span className="palco-etapa-rotulo" aria-live="polite">{rotuloEtapa}</span>
      <button className="palco-nav" onClick={avancar} disabled={indice >= total - 1}><span>Próximo</span><ArrowRight size={22} aria-hidden="true" /></button></div>
    <div className="presentation-hint">← → navegar <span>·</span> F tela cheia <span>·</span> Q QR Code <span>·</span> Esc sair</div>
  </section>;
}
