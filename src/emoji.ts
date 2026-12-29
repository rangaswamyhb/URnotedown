import { nameToEmoji } from 'gemoji';
import { $inputRule, $remark } from '@milkdown/kit/utils';
import { InputRule } from '@milkdown/kit/prose/inputrules';

// ":name:" that is not glued to other word characters or colons (so "10:30:45" and URLs are left alone).
const SHORTCODE = /(?<![\w:]):([\w+-]+):(?![\w:])/g;

/** Replace known ":name:" shortcodes (GitHub style, e.g. ":rocket:") with the emoji itself. */
export function replaceShortcodes(text: string): string {
  return text.replace(SHORTCODE, (whole, name: string) => nameToEmoji[name] ?? whole);
}

// Classic emoticons, same idea as markdown-it-emoji. They must stand alone (space or punctuation around them).
const EMOTICONS: Record<string, string> = {
  ':)': 'smiley', ':-)': 'smiley', '=)': 'smiley',
  ':(': 'disappointed', ':-(': 'disappointed',
  ';)': 'wink', ';-)': 'wink',
  ':D': 'smile', ':-D': 'smile',
  ':P': 'stuck_out_tongue', ':-P': 'stuck_out_tongue',
  '8-)': 'sunglasses', 'B-)': 'sunglasses',
  ":'(": 'cry', ':-O': 'open_mouth', ':O': 'open_mouth',
  '<3': 'heart',
};
const escapeRegExp = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const EMOTICON = new RegExp(
  `(?<=^|\\s)(${Object.keys(EMOTICONS).map(escapeRegExp).join('|')})(?=$|\\s|[.,!?;:)])`,
  'g',
);

/** Replace standalone emoticons like ":-)" or "8-)" with the emoji. */
export function replaceEmoticons(text: string): string {
  return text.replace(EMOTICON, (whole, face: string) => nameToEmoji[EMOTICONS[face]] ?? whole);
}

interface MdNode {
  type: string;
  value?: string;
  children?: MdNode[];
}

// Only plain text nodes: code blocks and inline code have their own node types and stay untouched.
function walk(node: MdNode): void {
  if (node.type === 'text' && node.value) node.value = replaceEmoticons(replaceShortcodes(node.value));
  node.children?.forEach(walk);
}

/** When a note is opened or pasted, ":rocket:" and ":-)" in the Markdown show (and are saved back) as emoji. */
export const emojiOnLoad = $remark('emoji-shortcodes', () => () => (tree) => walk(tree as unknown as MdNode));

/** While typing, finishing ":rocket:" turns it into 🚀. */
export const emojiOnType = $inputRule(
  () =>
    new InputRule(/(?<![\w:]):([\w+-]+):$/, (state, match, start, end) => {
      const emoji = nameToEmoji[match[1]];
      return emoji ? state.tr.insertText(emoji, start, end) : null;
    }),
);
