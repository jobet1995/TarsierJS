// Built-in validator placeholders.
// TODO(Phase 5): implement synchronous validators (and async variants where
// useful) that return structured ValidationResult values.
import type { Validator } from './validation-types.js';

/**
 * Creates a validator that rejects empty values.
 *
 * @throws Error until the Phase 5 forms layer is implemented.
 */
export function required(message = 'This field is required.'): Validator<unknown> {
  void message;
  throw new Error('@tarsier/forms: required() is not implemented yet.');
}

/**
 * Creates a validator that requires a minimum string length.
 *
 * @throws Error until the Phase 5 forms layer is implemented.
 */
export function minLength(length: number, message?: string): Validator<string> {
  void length;
  void message;
  throw new Error('@tarsier/forms: minLength() is not implemented yet.');
}

/**
 * Creates a validator that enforces a maximum string length.
 *
 * @throws Error until the Phase 5 forms layer is implemented.
 */
export function maxLength(length: number, message?: string): Validator<string> {
  void length;
  void message;
  throw new Error('@tarsier/forms: maxLength() is not implemented yet.');
}

/**
 * Creates a validator that requires a string to match a regular expression.
 *
 * @throws Error until the Phase 5 forms layer is implemented.
 */
export function pattern(expression: RegExp, message?: string): Validator<string> {
  void expression;
  void message;
  throw new Error('@tarsier/forms: pattern() is not implemented yet.');
}

/**
 * Creates a validator that accepts email-shaped strings.
 *
 * @throws Error until the Phase 5 forms layer is implemented.
 */
export function email(message?: string): Validator<string> {
  void message;
  throw new Error('@tarsier/forms: email() is not implemented yet.');
}
