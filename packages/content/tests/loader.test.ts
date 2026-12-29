// @vitest-environment node

import { afterEach, describe, expect, it } from 'vitest';
import { defineCollection, getCollection, loadContent } from '../src/index.js';
import { createTempRoot, removeTempRoot, writeContentFile } from './helpers.js';

interface PostData {
  readonly title: string;
  readonly tags: readonly string[];
}

const roots: string[] = [];

afterEach(async () => {
  for (const root of roots.splice(0)) {
    await removeTempRoot(root);
  }
});

describe('content loader', () => {
  it('loads every .trm (and .md) Markdown entry in each configured collection directory', async () => {
    const root = await createTempRoot();
    roots.push(root);
    await writeContentFile(
      root,
      'posts/hello-world.trm',
      ['---', 'title: Hello World', 'tags:', '  - intro', '---', '', '# Hello World'].join('\n'),
    );
    await writeContentFile(root, 'posts/plain.md', '# Plain Markdown\n');
    await writeContentFile(root, 'posts/nested/second-entry.md', '# Nested\n');
    await writeContentFile(root, 'pages/about.trm', '---\ntitle: About\n---\nAbout page\n');

    const posts = defineCollection({ name: 'posts', directory: 'posts' });
    const pages = defineCollection({ name: 'pages', directory: 'pages' });
    const content = await loadContent({ root, collections: [posts, pages] });

    expect(content.root).toBe(root);
    expect(Object.keys(content.collections).sort()).toEqual(['pages', 'posts']);
    expect(content.collections.posts?.entries.map((entry) => entry.id)).toEqual([
      'hello-world.trm',
      'nested/second-entry.md',
      'plain.md',
    ]);
    expect(content.collections.posts?.entries).toHaveLength(3);
    expect(content.collections.pages?.entries).toHaveLength(1);
  });

  it('parses frontmatter and body for each entry', async () => {
    const root = await createTempRoot();
    roots.push(root);
    const body = '\n# Hello World\n\nBody text.\n';
    await writeContentFile(
      root,
      'posts/hello-world.trm',
      `---\ntitle: Hello World\ndraft: true\ntags:\n  - intro\n  - cms\n---\n${body}`,
    );

    const posts = defineCollection<{ title: string; draft: boolean; tags: readonly string[] }>({
      name: 'posts',
      directory: 'posts',
    });
    const content = await loadContent({ root, collections: [posts] });
    const entries = getCollection<{ title: string; draft: boolean; tags: readonly string[] }>(
      content,
      'posts',
    );

    expect(entries).toHaveLength(1);
    const entry = entries[0];
    expect(entry?.id).toBe('hello-world.trm');
    expect(entry?.collection).toBe('posts');
    expect(entry?.slug).toBe('hello-world');
    expect(entry?.filePath).toBe('posts/hello-world.trm');
    expect(entry?.data).toEqual({ title: 'Hello World', draft: true, tags: ['intro', 'cms'] });
    expect(entry?.body).toBe(body);
  });

  it('ignores non-Markdown files and builds slugs from file paths', async () => {
    const root = await createTempRoot();
    roots.push(root);
    await writeContentFile(root, 'posts/Hello World.trm', '---\ntitle: Spaced\n---\nBody');
    await writeContentFile(root, 'posts/Guides/Getting Started.md', '---\ntitle: Guide\n---\nBody');
    await writeContentFile(root, 'posts/notes.txt', 'not markdown');
    await writeContentFile(root, 'posts/data.json', '{}');
    await writeContentFile(root, 'posts/image.png', 'not markdown');

    const posts = defineCollection({ name: 'posts', directory: 'posts' });
    const content = await loadContent({ root, collections: [posts] });
    const entries = getCollection(content, 'posts');

    expect(entries.map((entry) => entry.id)).toEqual([
      'Guides/Getting Started.md',
      'Hello World.trm',
    ]);
    expect(entries.map((entry) => entry.slug)).toEqual(['guides/getting-started', 'hello-world']);
    expect(entries.map((entry) => entry.filePath)).toEqual([
      'posts/Guides/Getting Started.md',
      'posts/Hello World.trm',
    ]);
  });

  it('applies the collection schema and reports invalid entries', async () => {
    const root = await createTempRoot();
    roots.push(root);
    await writeContentFile(
      root,
      'posts/valid.trm',
      ['---', 'title: Valid', 'tags:', '  - one', '---', '', 'Valid body'].join('\n'),
    );
    await writeContentFile(
      root,
      'posts/invalid.trm',
      ['---', 'description: Missing title', '---', '', 'Invalid body'].join('\n'),
    );

    const posts = defineCollection<PostData>({
      name: 'posts',
      directory: 'posts',
      schema: {
        parse(input) {
          const record = input as Record<string, unknown>;
          if (typeof record['title'] !== 'string') {
            throw new Error('title must be a string');
          }
          const rawTags = record['tags'];
          return {
            title: record['title'],
            tags: Array.isArray(rawTags) ? rawTags.map(String) : [],
          };
        },
      },
    });

    await expect(loadContent({ root, collections: [posts] })).rejects.toThrowError(
      /posts\/invalid\.trm[\s\S]*title must be a string/i,
    );
  });

  it('reports malformed frontmatter with file and line context and validates queries', async () => {
    const root = await createTempRoot();
    roots.push(root);
    await writeContentFile(
      root,
      'posts/malformed.trm',
      ['---', 'title: Broken', 'not a mapping line', '---', '', 'Body'].join('\n'),
    );

    const posts = defineCollection({ name: 'posts', directory: 'posts' });
    await expect(loadContent({ root, collections: [posts] })).rejects.toThrowError(
      /posts\/malformed\.trm[\s\S]*line 3/i,
    );

    const content = { root: 'content', collections: {} };
    expect(() => getCollection(content, 'posts')).toThrowError(/unknown collection "posts"/i);
  });

  it('returns typed entries from getCollection and rejects unknown collections', async () => {
    const root = await createTempRoot();
    roots.push(root);
    await writeContentFile(
      root,
      'posts/hello.trm',
      ['---', 'title: Hello', '---', '', 'Body'].join('\n'),
    );

    const posts = defineCollection<{ title: string }>({ name: 'posts', directory: 'posts' });
    const content = await loadContent({ root, collections: [posts] });
    const entries = getCollection<{ title: string }>(content, 'posts');

    expect(entries[0]?.data.title).toBe('Hello');
    expect(() => getCollection(content, 'missing')).toThrowError(
      /unknown collection "missing"[\s\S]*posts/i,
    );
  });
});
