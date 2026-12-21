import { scanStructure } from './structure';

/** Give each dropped image its own editable anchor, caption and alt text. */
export function imageSnippet(targets: string[], source: string): string {
  const { anchors, headings } = scanStructure(source);
  const used = new Set([...anchors, ...headings].map(({ id }) => id));
  const escape = (text: string) => text.replace(/[\\$}]/g, '\\$&');
  let tab = 0;
  const field = (value: string) => `\${${++tab}:${escape(value)}}`;
  return targets.map((target) => {
    const name = target.split('/').pop()?.replace(/\.[^.]+$/, '') ?? '';
    const title = name.replace(/^[.\s]+/, '').replace(/[-_]+/g, ' ').trim() || 'Image';
    const slug = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'image';
    const base = `fig-${slug}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return `[[${field(id)}]]\n.${field(title)}\nimage::${escape(target)}[${field('alt')}]`;
  }).join('\n\n');
}
