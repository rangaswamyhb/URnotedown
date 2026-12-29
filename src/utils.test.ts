import { describe, expect, it } from 'vitest';
import { parseHeadings } from './utils';

describe('parseHeadings', () => {
  it('finds headings with levels and strips inline markdown', () => {
    const md = '# Title\n\ntext\n\n## **Bold** and [link](http://x.y)\n\n### `code` ###\n';
    expect(parseHeadings(md)).toEqual([
      { level: 1, text: 'Title' },
      { level: 2, text: 'Bold and link' },
      { level: 3, text: 'code' },
    ]);
  });

  it('ignores code fences, front matter, and non-headings', () => {
    const md = '---\n# not a heading\n---\n\n```bash\n# comment\n```\n\n#nospace\n####### seven\n\n## Real\n';
    expect(parseHeadings(md)).toEqual([{ level: 2, text: 'Real' }]);
  });

  it('returns an empty list for empty notes', () => {
    expect(parseHeadings('')).toEqual([]);
  });
});
