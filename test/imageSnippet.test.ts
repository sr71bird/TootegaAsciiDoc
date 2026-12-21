import { describe, expect, it } from 'vitest';
import { imageSnippet } from '../src/language/imageSnippet';
import { analisarAsciiDoc } from '@core/components/asciidoc/parser/blocos';

describe('pasted image fields', () => {
  it('creates separate tab stops and avoids duplicate anchors across the document and a multi-file drop', () => {
    const snippet = imageSnippet(['a/site-map.png', 'b/site-map.svg'], '[[fig-site-map]]\n== Maps');
    expect(snippet).toBe([
      '[[${1:fig-site-map-2}]]', '.${2:site map}', 'image::a/site-map.png[${3:alt}]', '',
      '[[${4:fig-site-map-3}]]', '.${5:site map}', 'image::b/site-map.svg[${6:alt}]',
    ].join('\n'));
    const source = snippet.replace(/\$\{\d+:([^}]+)\}/g, '$1');
    expect(analisarAsciiDoc(source).documento.blocos).toMatchObject([
      { tipo: 'imagem', ancora: 'fig-site-map-2', titulo: 'site map', alvo: 'a/site-map.png' },
      { tipo: 'imagem', ancora: 'fig-site-map-3', titulo: 'site map', alvo: 'b/site-map.svg' },
    ]);
  });

  it('keeps Unicode titles and escapes snippet variables in filenames', () => {
    const snippet = imageSnippet(['Схема_$1.png'], '');
    expect(snippet).toContain('[[${1:fig-схема-1}]]');
    expect(snippet).toContain('.${2:Схема \\$1}');
    expect(snippet).toContain('image::Схема_\\$1.png');
  });
});
