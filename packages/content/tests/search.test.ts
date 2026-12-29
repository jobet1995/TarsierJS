// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { buildSearchIndex, defineCollection, restoreSearchIndex } from '../src/index.js';
import type { ContentEntry, LoadedContent, SerializedSearchIndex } from '../src/index.js';

function entry(
  collection: string,
  id: string,
  slug: string,
  data: Readonly<Record<string, unknown>>,
  body: string,
): ContentEntry {
  return { id, collection, slug, filePath: `${collection}/${id}`, data, body };
}

const postsDefinition = defineCollection({ name: 'posts', directory: 'posts' });
const pagesDefinition = defineCollection({ name: 'pages', directory: 'pages' });

const content: LoadedContent = {
  root: 'content',
  collections: {
    posts: {
      definition: postsDefinition,
      entries: [
        entry(
          'posts',
          'hello-tarsier.trm',
          'hello-tarsier',
          { title: 'Hello Tarsier', tags: ['intro', 'framework'] },
          '# Hello Tarsier\n\nTarsier makes reactivity simple. Signals drive updates.',
        ),
        entry(
          'posts',
          'reactivity-guide.trm',
          'reactivity-guide',
          { title: 'Reactivity Guide', tags: ['reactivity', 'architecture'] },
          '# Deep Dive\n\nFine-grained reactivity updates only affected DOM nodes.',
        ),
      ],
    },
    pages: {
      definition: pagesDefinition,
      entries: [
        entry(
          'pages',
          'about.trm',
          'about',
          { title: 'About', tags: ['meta'] },
          '# About\n\nThis page mentions reactivity once in the body only.',
        ),
      ],
    },
  },
};

describe('content search', () => {
  it('builds a deterministic index from titles, headings, tags, and bodies', async () => {
    const first = await buildSearchIndex(content);
    const second = await buildSearchIndex(content);

    expect(first.size).toBe(3);
    expect(first.documents()).toEqual(second.documents());
    expect(first.search('tarsier')[0]?.document.slug).toBe('hello-tarsier');
    expect(first.search('dive')[0]?.document.slug).toBe('reactivity-guide');
    expect(first.search('architecture')[0]?.document.slug).toBe('reactivity-guide');
    expect(first.search('signals')[0]?.document.slug).toBe('hello-tarsier');
    expect(first.search('META')[0]?.document.slug).toBe('about');
    expect(first.search('  HELLO   tarsier ')[0]?.document.slug).toBe('hello-tarsier');
  });

  it('indexes only the configured collections and respects includeBody', async () => {
    const onlyPosts = await buildSearchIndex(content, { collections: ['posts'] });
    expect(onlyPosts.size).toBe(2);
    expect(onlyPosts.documents().every((document) => document.collection === 'posts')).toBe(true);
    expect(onlyPosts.search('about')).toEqual([]);

    const noBody = await buildSearchIndex(content, { includeBody: false });
    expect(noBody.search('signals')).toEqual([]);
    expect(noBody.search('dive')[0]?.document.slug).toBe('reactivity-guide');
    expect(noBody.search('tarsier')[0]?.document.slug).toBe('hello-tarsier');
  });

  it('ranks title matches above body matches and returns excerpts', async () => {
    const rankingContent: LoadedContent = {
      root: 'content',
      collections: {
        posts: {
          definition: postsDefinition,
          entries: [
            entry(
              'posts',
              'body-match.trm',
              'body-match',
              { title: 'Unrelated Notes', tags: [] },
              `# Notes\n\n${'Intro text. '.repeat(8)}Reactivity is mentioned deep in this long body. ${'More words follow. '.repeat(8)}`,
            ),
            entry(
              'posts',
              'title-match.trm',
              'title-match',
              { title: 'Reactivity Handbook', tags: [] },
              '# Overview\n\nA short body with no repeated keyword.',
            ),
          ],
        },
      },
    };

    const index = await buildSearchIndex(rankingContent);
    const results = index.search('reactivity');
    expect(results).toHaveLength(2);
    expect(results[0]?.document.id).toBe('title-match.trm');
    expect(results[0]?.score).toBeGreaterThan(results[1]?.score ?? 0);
    expect(results[1]?.document.id).toBe('body-match.trm');
    expect(results[1]?.excerpt).toContain('Reactivity');
    expect(results[1]?.excerpt.length).toBeLessThan(220);
    expect(results[0]?.excerpt.length).toBeGreaterThan(0);
  });

  it('supports serialising and restoring the index for static builds', async () => {
    const index = await buildSearchIndex(content);
    const serialized = index.serialize();
    expect(typeof serialized).toBe('string');

    const restored = restoreSearchIndex(serialized);
    expect(restored.size).toBe(index.size);
    expect(restored.documents()).toEqual(index.documents());
    expect(restored.search('reactivity')).toEqual(index.search('reactivity'));

    const snapshot = JSON.parse(JSON.stringify(index)) as SerializedSearchIndex;
    expect(snapshot.documents).toHaveLength(3);
    const fromJson = restoreSearchIndex(snapshot);
    expect(fromJson.search('reactivity', 1)).toEqual(index.search('reactivity', 1));
    const viaBuild = await buildSearchIndex(serialized);
    expect(viaBuild.size).toBe(index.size);
  });

  it('returns no results for empty queries', async () => {
    const index = await buildSearchIndex(content);
    expect(index.search('')).toEqual([]);
    expect(index.search('   ')).toEqual([]);
    expect(index.search('!!!')).toEqual([]);
    expect(index.search('reactivity', 0)).toEqual([]);
    expect(index.search('reactivity', 1)).toHaveLength(1);
  });
});
