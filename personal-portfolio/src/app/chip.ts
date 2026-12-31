// Pure logic behind the pin configuration. Only type imports, so node --test can load it.
import type { Project, Tech } from './content';

/** Matching projects first, otherwise in their original order. */
export function orderProjects(list: readonly Project[], pin: Tech | null): Project[] {
  if (!pin) return [...list];
  return [...list].sort((a, b) => Number(b.tech.includes(pin)) - Number(a.tech.includes(pin)));
}

export function announcement(count: number, pin: Tech | null): string {
  if (!pin) return 'Showing all projects.';
  return count === 1
    ? `1 project uses ${pin}, moved to the top.`
    : `${count} projects use ${pin}, moved to the top.`;
}

export function projectId(name: string): string {
  return `project-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}
