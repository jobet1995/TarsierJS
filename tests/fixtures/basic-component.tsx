// Static fixture component used by integration tests and type tests.
import type { JSX } from '@tarsierjs/core/jsx-runtime';

export interface GreetingProps {
  readonly name?: string;
}

export function Greeting(props: GreetingProps): JSX.Element {
  return (
    <section class="greeting" data-testid="greeting">
      <h1>Hello, {props.name ?? 'Tarsier'}!</h1>
      <p>Static JSX fixture. Rendering requires the Phase 1 runtime.</p>
    </section>
  );
}
