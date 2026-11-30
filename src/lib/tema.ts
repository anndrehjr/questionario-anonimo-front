import { useSyncExternalStore } from 'react';

export type Tema = 'light' | 'dark';
export const ROTULO_TEMA: Record<Tema, string> = { light: 'Claro', dark: 'Escuro' };
const CHAVE = 'voto_tema';
const ouvintes = new Set<() => void>();

export function temaAtual(): Tema {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo === 'light' || salvo === 'dark') return salvo;
  } catch { /* armazenamento indisponível */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.dataset.theme = tema;
  document.documentElement.style.colorScheme = tema;
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', tema === 'dark' ? '#121417' : '#f7f8f5');
  ouvintes.forEach((f) => f());
}

/** Única preferência de tema do produto: grava, aplica no <html> e avisa quem está lendo (painel, apresentação, outras abas). */
export function salvarTema(tema: Tema): void {
  try { localStorage.setItem(CHAVE, tema); } catch { /* ignora */ }
  aplicarTema(tema);
}

function assinar(f: () => void) {
  ouvintes.add(f);
  const outraAba = (e: StorageEvent) => { if (e.key === CHAVE) aplicarTema(temaAtual()); };
  window.addEventListener('storage', outraAba);
  return () => { ouvintes.delete(f); window.removeEventListener('storage', outraAba); };
}
const lerDoDocumento = (): Tema => (document.documentElement.dataset.theme === 'dark' ? 'dark' : document.documentElement.dataset.theme === 'light' ? 'light' : temaAtual());

/** O tema vigente; atualiza em todos os componentes quando muda. */
export function useTema(): Tema {
  return useSyncExternalStore(assinar, lerDoDocumento, () => 'light');
}
