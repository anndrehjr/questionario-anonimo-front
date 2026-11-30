import { useState } from 'react';
import { salvarTema, temaAtual, type Tema } from '../lib/tema';
import { AnimatedThemeToggler } from './ui/animated-theme-toggler';

/** Botão de tema com transição animada (círculo que se expande a partir do botão). O tema continua salvo por salvarTema (data-theme + localStorage). */
export function ThemeToggle() {
  const [tema, setTema] = useState<Tema>(temaAtual);
  return (
    <AnimatedThemeToggler
      className="theme-toggle"
      theme={tema}
      onThemeChange={(novo) => { salvarTema(novo); setTema(novo); }}
      aria-label={tema === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
      title={tema === 'dark' ? 'Tema claro' : 'Tema escuro'}
    />
  );
}
