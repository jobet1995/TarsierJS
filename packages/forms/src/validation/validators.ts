// Built-in validators for @tarsierjs/forms.
//
// Every validator returns a structured `ValidationResult` (never throws for
// invalid input), so validators can be composed and awaited uniformly.
import type { ValidationResult, Validator } from './validation-types.js';

const EMAIL_PATTERN =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

function valid(): ValidationResult {
  return { valid: true };
}

function invalid(message: string): ValidationResult {
  return { valid: false, message };
}

function lengthMessage(comparison: 'at least' | 'at most', length: number): string {
  const unit = length === 1 ? 'character' : 'characters';
  return `Must be ${comparison} ${length} ${unit}.`;
}

/**
 * Creates a validator that rejects empty values.
 *
 * Strings containing only whitespace, `null`, `undefined`, and empty arrays
 * are treated as empty. Other values (including `0` and `false`) are present.
 */
export function required(message = 'This field is required.'): Validator<unknown> {
  return (value: unknown): ValidationResult => {
    if (value === null || value === undefined) {
      return invalid(message);
    }
    if (typeof value === 'string' && value.trim().length === 0) {
      return invalid(message);
    }
    if (Array.isArray(value) && value.length === 0) {
      return invalid(message);
    }
    return valid();
  };
}

/**
 * Creates a validator that requires a minimum string length.
 *
 * The bound is inclusive: a string of exactly `length` characters is valid.
 */
export function minLength(length: number, message?: string): Validator<string> {
  const errorMessage = message ?? lengthMessage('at least', length);
  return (value: string): ValidationResult => {
    if (value.length < length) {
      return invalid(errorMessage);
    }
    return valid();
  };
}

/**
 * Creates a validator that enforces a maximum string length.
 *
 * The bound is inclusive: a string of exactly `length` characters is valid.
 */
export function maxLength(length: number, message?: string): Validator<string> {
  const errorMessage = message ?? lengthMessage('at most', length);
  return (value: string): ValidationResult => {
    if (value.length > length) {
      return invalid(errorMessage);
    }
    return valid();
  };
}

/**
 * Creates a validator that requires a string to match a regular expression.
 *
 * Stateful expressions (`g` / `y`) are reset before and after testing so
 * repeated validations are deterministic.
 */
export function pattern(expression: RegExp, message?: string): Validator<string> {
  const errorMessage = message ?? 'Value does not match the required pattern.';
  return (value: string): ValidationResult => {
    expression.lastIndex = 0;
    const matches = expression.test(value);
    expression.lastIndex = 0;
    return matches ? valid() : invalid(errorMessage);
  };
}

/**
 * Creates a validator that accepts email-shaped strings.
 */
export function email(message?: string): Validator<string> {
  const errorMessage = message ?? 'Please enter a valid email address.';
  return (value: string): ValidationResult => {
    return EMAIL_PATTERN.test(value) ? valid() : invalid(errorMessage);
  };
}
