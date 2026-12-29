import { describe, expectTypeOf, it } from 'vitest';
import {
  compileMarkdown,
  defineCollection,
  getCollection,
  loadContent,
  parseFrontmatter,
} from '@jobet1995/content';
import type {
  CollectionDefinition,
  CompiledMarkdown,
  ContentEntry,
  LoadedContent,
  MarkdownHeading,
  ParsedFrontmatter,
} from '@jobet1995/content';

interface PostData {
  readonly title: string;
  readonly tags: readonly string[];
}

describe('content types', () => {
  it('types collections with frontmatter schemas', () => {
    const posts = defineCollection<PostData>({
      name: 'posts',
      directory: 'posts',
      schema: { parse: (input) => input as PostData },
    });

    expectTypeOf(posts).toEqualTypeOf<CollectionDefinition<PostData>>();

    const load = () => loadContent({ root: 'content', collections: [posts] });
    expectTypeOf(load).returns.toEqualTypeOf<Promise<LoadedContent>>();
  });

  it('types content queries', () => {
    expectTypeOf(getCollection<PostData>).returns.toEqualTypeOf<
      readonly ContentEntry<PostData>[]
    >();
    expectTypeOf(loadContent).returns.toEqualTypeOf<Promise<LoadedContent>>();
  });

  it('types frontmatter and Markdown outputs', () => {
    expectTypeOf(parseFrontmatter<PostData>).returns.toEqualTypeOf<ParsedFrontmatter<PostData>>();
    expectTypeOf(compileMarkdown).returns.toEqualTypeOf<CompiledMarkdown>();
    expectTypeOf<MarkdownHeading['depth']>().toEqualTypeOf<1 | 2 | 3 | 4 | 5 | 6>();
  });
});
