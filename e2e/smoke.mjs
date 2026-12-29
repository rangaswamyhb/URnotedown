// End-to-end smoke test. Run with the dev server up: `npm run dev` then `node e2e/smoke.mjs`.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const URL = process.env.RNOTES_URL ?? 'http://127.0.0.1:5173';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.goto(URL);
await page.waitForSelector('.ProseMirror');

// Branding: app name in the tab title, status bar and favicon
assert.equal(await page.title(), 'URnotedown', 'page title');
assert.ok((await page.locator('.status-remote').innerText()).includes('URnotedown'), 'status bar shows the app name');
assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'), '/favicon.png', 'favicon linked');
const favicon = await page.request.get(URL + '/favicon.png');
assert.ok(favicon.ok() && (favicon.headers()['content-type'] ?? '').includes('image/png'), 'favicon is served');

// Layout: folders, notes, rendered markdown
assert.deepEqual(
  await page.locator('.tree-label').allInnerTexts(),
  ['All Notes', 'Personal', 'Work'],
);
assert.ok(await page.locator('.ProseMirror h2').count(), 'heading is rendered');
const text = await page.locator('.ProseMirror').innerText();
assert.ok(!text.includes('## Try it'), 'raw markdown symbols must not be visible');
assert.ok(await page.locator('.ProseMirror .milkdown-icon.label.checked').count(), 'task list is rendered');
await page.screenshot({ path: 'e2e/light.png' });

// Outline (right panel): lists headings, click scrolls the editor to it
assert.deepEqual(await page.locator('.outline-item').allInnerTexts(), ['Try it']);
await page.locator('.outline-item', { hasText: 'Try it' }).click();

// Hide / show every pane, and the choice survives a reload
// Toggles: notes list lives in the Folders pane header, folders/outline in the editor toolbar.
const panes = [
  ['notes list', '.note-list', '.sidebar'],
  ['folders', '.sidebar', '.editor-bar'],
  ['outline', '.outline', '.outline'], // outline also has its own close button
];
for (const [label, sel, scope] of panes) {
  await page.locator(`${scope} button[aria-label="Hide ${label}"]`).click();
  assert.equal(await page.locator(sel).count(), 0, `${label} hidden`);
}
await page.reload();
await page.waitForSelector('.editor-bar');
await page.locator('button[aria-label="Show folders"]').waitFor();
for (const [, sel] of panes) assert.equal(await page.locator(sel).count(), 0, 'stays hidden after reload');
// Show folders first: the notes-list button is inside that pane.
for (const [label, sel] of [panes[1], panes[0], panes[2]]) {
  await page.locator(`button[aria-label="Show ${label}"]`).click();
  assert.equal(await page.locator(sel).count(), 1, `${label} shown`);
}

// Clicking a folder brings the notes list back if it was hidden
await page.locator('.sidebar button[aria-label="Hide notes list"]').click();
assert.equal(await page.locator('.note-list').count(), 0, 'notes list hidden');
await page.locator('.tree-label', { hasText: 'Work' }).click();
await page.locator('.note-list').waitFor();
assert.equal(await page.locator('.note-list h2').innerText(), 'Work');
// Drag handles: resize, remember, and hide when dragged fully closed
const widthOf = (sel) => page.locator(sel).evaluate((el) => el.offsetWidth); // ignores the slide-in animation
const drag = async (pane, dx) => {
  const box = await page.locator(`.resizer[aria-label="Resize ${pane}"]`).boundingBox();
  const x = box.x + 4, y = box.y + 200;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y, { steps: 4 });
  await page.mouse.move(x + dx, y, { steps: 4 });
  await page.mouse.up();
};
const editorBefore = await widthOf('.editor');
const notesBefore = await widthOf('.note-list');
await drag('notes', 80);
assert.ok(Math.abs((await widthOf('.note-list')) - (notesBefore + 80)) < 2, 'notes list widened by the drag');
assert.ok((await widthOf('.editor')) < editorBefore - 70, 'editor shrinks while the list grows');
await drag('notes', -1000); // way too far left: must hide, not go negative
assert.equal(await page.locator('.note-list').count(), 0, 'notes list hidden by dragging it closed');
assert.ok((await widthOf('.editor')) > editorBefore, 'editor takes the freed space');
await page.locator('.sidebar button[aria-label="Show notes list"]').click();
assert.ok(Math.abs((await widthOf('.note-list')) - (notesBefore + 80)) < 2, 'notes list returns at its last width');
const outlineBefore = await widthOf('.outline');
await drag('outline', 60); // dragging right shrinks the right-hand panel
assert.ok(Math.abs((await widthOf('.outline')) - (outlineBefore - 60)) < 2, 'outline narrowed from the other side');
await drag('outline', 1000);
assert.equal(await page.locator('.outline').count(), 0, 'outline hidden by dragging it closed');
await page.locator('button[aria-label="Show outline"]').click();
assert.ok(Math.abs((await widthOf('.outline')) - (outlineBefore - 60)) < 2, 'outline returns at its last width');
await drag('folders', -1000);
assert.equal(await page.locator('.sidebar').count(), 0, 'folders hidden by dragging it closed');
await page.locator('button[aria-label="Show folders"]').click();
await page.reload();
await page.waitForSelector('.editor-bar');
assert.ok(Math.abs((await widthOf('.note-list')) - (notesBefore + 80)) < 2, 'widths survive a reload');
// The rendered markdown has no frame of its own
await page.locator('.note-item').first().click();
await page.waitForSelector('.ProseMirror');
const frame = await page.evaluate(() => {
  const s = getComputedStyle(document.querySelector('.ProseMirror'));
  return { shadow: s.boxShadow, border: s.borderTopWidth, radius: s.borderTopLeftRadius };
});
assert.deepEqual(frame, { shadow: 'none', border: '0px', radius: '0px' }, 'editor content has no card around it');

// Folder navigation + table rendering
await page.locator('.tree-label', { hasText: 'Work' }).click();
await page.locator('.note-item', { hasText: 'Meeting notes' }).click();
await page.waitForSelector('.ProseMirror table', { state: 'attached' });
assert.ok(await page.locator('.ProseMirror table td, .ProseMirror table th').first().isVisible(), 'table cells visible');
assert.deepEqual(await page.locator('.outline-item').allInnerTexts(), ['Weekly sync']);

// Nested folders expand
await page.locator('.tree-label', { hasText: 'Personal' }).click();
await page.locator('.tree-label', { hasText: 'Recipes' }).waitFor();

// Create a note, type, rename, persist across reload
await page.locator('button[aria-label="New note"]').click();
await page.waitForSelector('.title-input');
await page.locator('.ProseMirror').click();
await page.keyboard.type('Hello **bold** world');
await page.waitForFunction(() => document.querySelector('.status-save')?.textContent?.includes('Saved'));
await page.locator('.title-input').fill('My first note');
await page.locator('.title-input').press('Enter');
await page.locator('.note-item', { hasText: 'My first note' }).waitFor();
await page.reload();
await page.waitForSelector('.tree-label');
await page.locator('.tree-label', { hasText: 'Personal' }).click();
await page.locator('.note-item', { hasText: 'My first note' }).click();
await page.waitForSelector('.ProseMirror strong');
assert.equal(await page.locator('.ProseMirror strong').first().innerText(), 'bold');

// Search
await page.locator('#note-search').fill('tomato');
assert.equal(await page.locator('.note-item').count(), 1);
await page.locator('#note-search').fill('');

// Emoji: shortcodes turn into emoji while typing and when pasting Markdown
await page.locator('.ProseMirror').click();
await page.keyboard.press('Control+End');
await page.keyboard.type(' :tada:');
await page.keyboard.press('Enter');
await page.keyboard.press('Enter');
const bigSvg = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><rect width="900" height="900" fill="red"/></svg>');
const tableMd = `Faces: :-) 8-) ;)

![Big](${bigSvg}) after

| Option | Description | Status |
| --- | --- | --- |
| engine | engine to be used for processing templates. Handlebars is the default. | ok |
| ext | extension to be used for dest files. | :rocket: soon |
`;
await page.evaluate((text) => {
  const dt = new DataTransfer();
  dt.setData('text/plain', text);
  document.querySelector('.ProseMirror').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
}, tableMd);
const bench = page.locator('.table-wrapper:visible').first();
await bench.waitFor();
const editorText = await page.locator('.ProseMirror').innerText();
assert.ok(editorText.includes('🎉') && editorText.includes('🚀'), 'emoji shortcodes rendered');
assert.ok(!editorText.includes(':rocket:') && !editorText.includes(':tada:'), 'no raw shortcodes left');
assert.ok(['😃', '😎', '😉'].every((e) => editorText.includes(e)), 'emoticons rendered');
const imgHeight = await page.locator('.ProseMirror img[alt="Big"]').first().evaluate((i) => i.getBoundingClientRect().height);
assert.ok(imgHeight > 0 && imgHeight <= 361, `big image is capped, was ${imgHeight}px`);
// Column widths follow the text: the long Description column is wider than the short Option column
const colWidths = await bench.locator('tr:first-child > *').evaluateAll((cells) => cells.map((c) => c.getBoundingClientRect().width));
assert.ok(colWidths[1] > colWidths[0] * 1.3, `description column wider than option column: ${colWidths}`);
// Drag a column by its handle to reorder it
const firstHead = await bench.locator('th').nth(0).boundingBox();
const lastHead = await bench.locator('th').nth(2).boundingBox();
await page.mouse.move(firstHead.x + 20, firstHead.y + 15);
const colHandle = page.locator('.cell-handle[data-role="col-drag-handle"][data-show="true"]');
await colHandle.waitFor();
await page.waitForTimeout(400); // the handle fades and slides into place
const hb = await colHandle.boundingBox();
await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
await page.mouse.down();
// Milkdown throttles drag-over to 20ms, so move at human speed instead of teleporting.
for (let i = 1; i <= 12; i++) {
  await page.mouse.move(hb.x + ((lastHead.x + lastHead.width - 10 - hb.x) * i) / 12, lastHead.y + 15);
  await page.waitForTimeout(30);
}
await page.waitForTimeout(100);
await page.mouse.up();
await page.waitForFunction(
  () => [...document.querySelectorAll('.table-wrapper')].find((w) => w.getBoundingClientRect().width)?.querySelector('th')?.innerText.trim() === 'Description',
  null,
  { timeout: 3000 },
).catch(() => assert.fail('column was not moved by dragging its handle'));

// Raw / preview toggle: preview is the default, raw shows editable Markdown source
assert.equal(await page.locator('.raw-editor').count(), 0, 'opens in preview');
await page.locator('button[aria-label="Show raw Markdown"]').click();
const rawBox = page.locator('.raw-editor');
await rawBox.waitFor();
assert.equal(await page.locator('.ProseMirror').count(), 0, 'preview editor is replaced by the raw one');
const rawText = await rawBox.inputValue();
assert.ok(rawText.includes('Hello') && rawText.includes('**bold**') && rawText.includes('🚀'), 'raw view shows the Markdown source');
await rawBox.click();
await page.keyboard.press('Control+End');
await page.keyboard.type('\n\nRAW-EDIT here');
await page.locator('button[aria-label="Show preview"]').click();
await page.waitForSelector('.ProseMirror');
assert.ok((await page.locator('.ProseMirror').innerText()).includes('RAW-EDIT here'), 'raw edit shows up in the preview');
assert.equal(await page.locator('.raw-editor').count(), 0, 'back in preview');
// Not remembered: another note opens in preview even if raw was on
await page.locator('button[aria-label="Show raw Markdown"]').click();
await page.locator('.raw-editor').waitFor();
await page.locator('.note-item', { hasText: 'Shopping list' }).click();
await page.waitForSelector('.ProseMirror');
assert.equal(await page.locator('.raw-editor').count(), 0, 'next note opens in preview');
await page.locator('.note-item', { hasText: 'My first note' }).click();
await page.waitForSelector('.ProseMirror');

// Delete (two-step confirm)
await page.locator('button[aria-label="Delete note"]').click();
await page.locator('button[aria-label="Delete note"]').click();
await page.waitForFunction(() => !document.body.innerText.includes('My first note'));

// Themes: all of them are offered; each one restyles the editor AND the status bar; the choice persists
const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
await page.locator('button[aria-label="Change theme"]').click();
const themeNames = await page.locator('.theme-item .theme-name').allInnerTexts();
assert.ok(themeNames.length >= 20, `many themes offered: ${themeNames.length}`);
const themeItem = (name) => page.locator('.theme-item').filter({ has: page.getByText(name, { exact: true }) });
const seenLooks = new Set();
for (const name of themeNames) {
  await themeItem(name).click();
  await page.waitForTimeout(450); // let the soft color transition finish
  const t = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const bg = (sel) => getComputedStyle(document.querySelector(sel)).backgroundColor;
    return {
      mode: document.documentElement.dataset.mode,
      canvas: getComputedStyle(document.querySelector('.app')).backgroundColor,
      editor: bg('.editor'), badge: bg('.status-remote'), sidebar: bg('.sidebar'),
      wantEditor: root.getPropertyValue('--bg-editor').trim(), wantAccent: root.getPropertyValue('--accent').trim(),
      wantSidebar: root.getPropertyValue('--bg-sidebar').trim(),
    };
  });
  assert.equal(t.editor, rgb(t.wantEditor), `${name}: editor color`);
  assert.equal(t.badge, rgb(t.wantAccent), `${name}: status bar badge color`);
  assert.equal(t.sidebar, rgb(t.wantSidebar), `${name}: sidebar color`);
  const [r, g, b] = t.editor.match(/\d+/g).map(Number);
  assert.equal(t.mode, 0.299 * r + 0.587 * g + 0.114 * b > 128 ? 'light' : 'dark', `${name}: mode matches the editor brightness`);
  seenLooks.add(`${t.canvas}|${t.editor}|${t.sidebar}|${t.badge}`);
}
assert.equal(seenLooks.size, themeNames.length, 'every theme looks different');
await themeItem('Catppuccin Mocha').click();
await page.keyboard.press('Escape');
assert.equal(await page.locator('.theme-menu').count(), 0, 'menu closes on Escape');
await page.reload();
await page.waitForSelector('.tree-label');
assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'catppuccin-mocha', 'theme persists');
await page.locator('button[aria-label="Change theme"]').click();
await themeItem('Dark Modern').click();
await page.keyboard.press('Escape');
await page.locator('.note-item').first().click();
await page.waitForSelector('.ProseMirror');
await page.screenshot({ path: 'e2e/dark.png' });

await browser.close();
assert.deepEqual(errors, [], `console errors: ${errors.join(' | ')}`);
console.log('E2E smoke test passed');
