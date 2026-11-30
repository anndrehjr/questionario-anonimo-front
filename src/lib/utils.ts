export function slugify(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
export const cn = (...classes: (string | false | null | undefined)[]): string => classes.filter(Boolean).join(' ');
