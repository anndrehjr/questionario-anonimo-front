import { ROTULO_TEMA, salvarTema, useTema } from '../lib/tema';
import { AnimatedThemeToggler } from './ui/animated-theme-toggler';

/** Único botão de tema do produto (painel, login e apresentação): círculo que se expande a partir do botão. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const tema = useTema();
  const destino = tema === 'dark' ? 'light' : 'dark';
  return (
    <AnimatedThemeToggler
      className={('theme-toggle ' + className).trim()}
      theme={tema}
      onThemeChange={salvarTema}
      aria-label={`Tema ${ROTULO_TEMA[tema]}. Mudar para ${ROTULO_TEMA[destino]}`}
      title={`Mudar para tema ${ROTULO_TEMA[destino]}`}
    />
  );
}
