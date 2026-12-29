// Typed form controller placeholder.
// TODO(Phase 5): back form values and field state with signals from
// @tarsier/reactivity, run validators in order (sync and async), track touched
// and dirty state, and expose submission status with clear error handling.
import type { Form, FormOptions } from './form-types.js';

/**
 * Creates a typed form controller.
 *
 * @throws Error until the Phase 5 forms layer is implemented.
 */
export function createForm<TValues extends object>(options: FormOptions<TValues>): Form<TValues> {
  void options;
  throw new Error('@tarsier/forms: createForm() is not implemented yet.');
}
