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

describe('collections', () => {
  it('defines a typed collection mapped to a content directory', () => {
    const schema = {
      parse(input: unknown): PostData {
        const record = input as Record<string, unknown>;
        return {
          title: String(record['title']),
          tags: Array.isArray(record['tags']) ? record['tags'].map(String) : [],
        };
      },
    };
    const posts = defineCollection<PostData>({
      name: 'posts',
      directory: 'blog/posts',
      schema,
    });

    expect(posts.name).toBe('posts');
    expect(posts.directory).toBe('blog/posts');
    expect(posts.schema).toBe(schema);

    const plain = defineCollection({ name: 'pages', directory: 'pages' });
    expect(plain.name).toBe('pages');
    expect(plain.directory).toBe('pages');
    expect('schema' in plain).toBe(false);

    expect(() => defineCollection({ name: '', directory: 'posts' })).toThrowError(
      /collection name/i,
    );
    expect(() => defineCollection({ name: 'bad name', directory: 'posts' })).toThrowError(
      /invalid collection name/i,
    );
    expect(() => defineCollection({ name: 'posts', directory: '../posts' })).toThrowError(
      /relative|\.\./i,
    );
    expect(() => defineCollection({ name: 'posts', directory: '/absolute/posts' })).toThrowError(
      /relative/i,
    );
    expect(() => defineCollection({ name: 'posts', directory: '' })).toThrowError(
      /collection directory/i,
    );
  });

  it('applies the collection schema to parsed frontmatter', async () => {
    const root = await createTempRoot();
    roots.push(root);
    await writeContentFile(
      root,
      'posts/hello.trm',
      ['---', 'title: Hello', 'tags:', '  - one', '  - two', '---', '', '# Hello'].join('\n'),
    );

    const posts = defineCollection<PostData>({
      name: 'posts',
      directory: 'posts',
      schema: {
        parse(input) {
          const record = input as Record<string, unknown>;
          if (typeof record['title'] !== 'string') {
            throw new Error('title is required');
          }
          const rawTags = record['tags'];
          return {
            title: record['title'].trim(),
            tags: Array.isArray(rawTags) ? rawTags.map((tag) => String(tag).toUpperCase()) : [],
          };
        },
      },
    });

    const content = await loadContent({ root, collections: [posts] });
    const entries = getCollection<PostData>(content, 'posts');

    expect(entries).toHaveLength(1);
    expect(entries[0]?.data).toEqual({ title: 'Hello', tags: ['ONE', 'TWO'] });
    expect(entries[0]?.body).toContain('# Hello');
  });

  it('reports a clear error when frontmatter fails validation', async () => {
    const root = await createTempRoot();
    roots.push(root);
    await writeContentFile(
      root,
      'posts/broken.trm',
      ['---', 'description: Missing title', '---', '', 'Body'].join('\n'),
    );

    const posts = defineCollection<PostData>({
      name: 'posts',
      directory: 'posts',
      schema: {
        parse(input) {
          const record = input as Record<string, unknown>;
          if (typeof record['title'] !== 'string') {
            throw new Error('title is required');
          }
          return { title: record['title'], tags: [] };
        },
      },
    });

    await expect(loadContent({ root, collections: [posts] })).rejects.toThrowError(
      /posts\/broken\.trm[\s\S]*title is required/i,
    );
  });
});
