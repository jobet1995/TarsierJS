import { describe, expect, it } from 'vitest';
import { Greeting } from '../fixtures/basic-component';

// Integration tests consume the built workspace packages through their public
// package names. `npm test` builds the packages before running Vitest.
describe('component rendering (integration)', () => {
  it.todo('renders static JSX into a happy-dom container');
  it.todo('renders nested components and fragments');
  it.todo('updates only the DOM nodes affected by a reactive change');

  it('reports that the JSX runtime is not implemented yet', () => {
    // Calling the fixture invokes the placeholder `jsx`/`jsxs` factories from
    // `@tarsier/core/jsx-runtime`, which fail loudly until Phase 1 lands.
    expect(() => Greeting({ name: 'Tarsier' })).toThrowError(/not implemented/i);
  });
});
