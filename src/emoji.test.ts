import { describe, expect, it } from 'vitest';
import { replaceEmoticons, replaceShortcodes } from './emoji';

describe('replaceShortcodes', () => {
  it('turns known shortcodes into emoji', () => {
    expect(replaceShortcodes('Ship it :rocket: and :+1:!')).toBe('Ship it 🚀 and 👍!');
  });
  it('leaves unknown names, times and URLs alone', () => {
    expect(replaceShortcodes(':nope:')).toBe(':nope:');
    expect(replaceShortcodes('at 10:30:45 today')).toBe('at 10:30:45 today');
    expect(replaceShortcodes('http://host:8080:x')).toBe('http://host:8080:x');
  });
  it('keeps real emoji as they are', () => {
    expect(replaceShortcodes('🎉 done')).toBe('🎉 done');
  });
});

describe('replaceEmoticons', () => {
  it('turns standalone emoticons into emoji', () => {
    expect(replaceEmoticons(':-) :-( 8-) ;)')).toBe('😃 😞 😎 😉');
    expect(replaceEmoticons('Thanks :)')).toBe('Thanks 😃');
    expect(replaceEmoticons('I <3 this.')).toBe('I ❤️ this.');
  });
  it('does not touch faces glued to words', () => {
    expect(replaceEmoticons('foo:)bar')).toBe('foo:)bar');
    expect(replaceEmoticons('call(f;)')).toBe('call(f;)');
    expect(replaceEmoticons('http://x.com:8080')).toBe('http://x.com:8080');
  });
});
