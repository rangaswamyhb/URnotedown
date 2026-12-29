import type { MemoryVault } from './memoryVault';

/** First-run demo content so the UI is not empty. */
export async function seedVault(vault: MemoryVault): Promise<string> {
  const work = await vault.createFolder('', 'Work');
  const personal = await vault.createFolder('', 'Personal');
  const recipes = await vault.createFolder(personal, 'Recipes');

  const welcome = await vault.createNote('', 'Welcome to URnotedown');
  await vault.write(
    welcome,
    `Your notes are plain **Markdown** files. Folders in the sidebar are real folders.

## Try it
- Type \`/\` for the block menu
- Select text for the formatting toolbar
- Paste or type Markdown and it renders instantly

- [x] Create a note
- [ ] Add a folder
- [ ] Write something great

> Notes are saved automatically.
`,
  );

  const meeting = await vault.createNote(work, 'Meeting notes');
  await vault.write(
    meeting,
    `# Weekly sync

| Topic | Owner | Status |
| ----- | ----- | ------ |
| Release plan | Asha | In progress |
| Test report | Ravi | Done |

1. Review last week
2. Plan next sprint
`,
  );

  const shopping = await vault.createNote(personal, 'Shopping list');
  await vault.write(shopping, `- [ ] Milk\n- [ ] Rice\n- [x] Coffee\n`);

  const pasta = await vault.createNote(recipes, 'Tomato pasta');
  await vault.write(
    pasta,
    `Boil the pasta, then simmer tomatoes with **garlic** and *basil*.

\`\`\`bash
echo "Serves 2"
\`\`\`
`,
  );
  return welcome;
}
