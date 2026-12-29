// Public entry point for @tarsier/forms.
//
// Phase 5 priority: implement typed form state, validation, and submission.
// Every runtime export below is a placeholder that throws a "not implemented"
// error.
export { createForm } from './form/create-form.js';
export { email, maxLength, minLength, pattern, required } from './validation/validators.js';
export type * from './types/index.js';
