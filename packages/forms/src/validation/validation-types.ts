// Public validation types for @jobet1995/forms.

/** Result returned by a field validator. */
export interface ValidationResult {
  /** Whether the value passed the rule. */
  readonly valid: boolean;
  /** Human-readable error shown when `valid` is false. */
  readonly message?: string;
}

/** Synchronous or asynchronous validation rule for a single field value. */
export type Validator<TValue = unknown> = (
  value: TValue,
) => ValidationResult | Promise<ValidationResult>;
