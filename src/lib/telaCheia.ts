import { useSyncExternalStore } from 'react';

export const telaCheiaDisponivel = () => typeof document !== 'undefined' && !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false;
const ativa = () => !!document.fullscreenElement;

/** Deve ser chamada direto no clique (gesto do usuário). Usa <html>, que continua montado na troca de rota. Retorna false se o navegador bloquear. */
export async function entrarTelaCheia(): Promise<boolean> {
  if (!telaCheiaDisponivel() || ativa()) return ativa();
  try { await document.documentElement.requestFullscreen(); return true; } catch { return false; }
}
export async function sairTelaCheia(): Promise<void> {
  if (ativa()) { try { await document.exitFullscreen(); } catch { /* ignora */ } }
}

function assinar(f: () => void) { document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }
/** Estado real da tela cheia, inclusive quando a saída acontece pelo navegador. */
export function useTelaCheia(): boolean { return useSyncExternalStore(assinar, ativa, () => false); }
