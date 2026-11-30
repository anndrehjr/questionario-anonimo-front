import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import './palco.css';

const FOCAVEIS = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"]),summary';

/**
 * Detalhe ampliado sobre a apresentação. Enquanto está aberto:
 * - Esc fecha só o detalhe (não sai da apresentação);
 * - as teclas de navegação da apresentação (setas, espaço) ficam bloqueadas;
 * - o foco fica preso na janela e volta ao cartão de origem ao fechar.
 */
export function PalcoDetalhe({ titulo, onClose, retorno, children, larga = false }: { titulo: string; onClose: () => void; retorno: HTMLElement | null; children: ReactNode; larga?: boolean }) {
  const caixa = useRef<HTMLDivElement>(null);
  const fechar = useRef<HTMLButtonElement>(null);
  const aoFechar = useRef(onClose); aoFechar.current = onClose;
  const volta = useRef(retorno); volta.current = retorno;

  useEffect(() => {
    fechar.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); aoFechar.current(); return; }
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) { e.stopPropagation(); return; }
      if (e.key === 'Tab' && caixa.current) {
        const itens = [...caixa.current.querySelectorAll<HTMLElement>(FOCAVEIS)];
        if (itens.length === 0) return;
        const primeiro = itens[0]; const ultimo = itens[itens.length - 1];
        const dentro = caixa.current.contains(document.activeElement);
        if (e.shiftKey && (document.activeElement === primeiro || !dentro)) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && (document.activeElement === ultimo || !dentro)) { e.preventDefault(); primeiro.focus(); }
      }
    };
    window.addEventListener('keydown', tecla, true);
    return () => { window.removeEventListener('keydown', tecla, true); window.setTimeout(() => volta.current?.focus(), 0); };
  }, []);

  return <div className="palco-fundo" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div ref={caixa} className={'palco-detalhe' + (larga ? ' larga' : '')} role="dialog" aria-modal="true" aria-label={titulo}>
      <button ref={fechar} className="palco-fechar" onClick={onClose}><X size={22} aria-hidden="true"/> Fechar</button>
      {children}
    </div>
  </div>;
}
