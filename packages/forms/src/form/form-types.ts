// Public types for typed forms built on Tarsier.js reactivity.
import type { Validator } from '../validation/validation-types.js';

/** Convenience alias for plain form value objects. */
export type FormValues = Readonly<Record<string, unknown>>;

/** String keys of a form's value object. */
export type FieldName<TValues extends object> = Extract<keyof TValues, string>;

/** Reactive state of a single field. */
export interface FieldState<TValue = unknown> {
  readonly value: TValue;
  /** First validation error message, or `null` when the field is valid. */
  readonly error: string | null;
  /** Whether the field has been blurred or otherwise marked as touched. */
  readonly touched: boolean;
  /** Whether the current value differs from the initial value. */
  readonly dirty: boolean;
}

/** Options for `createForm`. */
export interface FormOptions<TValues extends object> {
  /** Starting values for every field. */
  readonly initialValues: TValues;
  /** Per-field validators, run in order. */
  readonly validators?: {
    readonly [K in keyof TValues]?: readonly Validator<TValues[K]>[];
  };
  /** Called with the validated values when `submit()` succeeds. */
  readonly onSubmit?: (values: TValues) => void | Promise<void>;
}

/** Typed form controller. Reads are reactive through `@tarsierjs/reactivity`. */
export interface Form<TValues extends object> {
  /** Reactive read of all current values. */
  values(): TValues;
  /** Reactive read of a single field's state. */
  field<K extends FieldName<TValues>>(name: K): FieldState<TValues[K]>;
  /** Updates a single field value and marks it dirty. */
  setValue<K extends FieldName<TValues>>(name: K, value: TValues[K]): void;
  /** Marks a field as touched or untouched. */
  setTouched<K extends FieldName<TValues>>(name: K, touched: boolean): void;
  /** Validates every field and resolves to whether the form is valid. */
  validate(): Promise<boolean>;
  /** Validates, then calls `onSubmit` with the current values when valid. */
  submit(): Promise<void>;
  /** Restores initial values and clears errors and touched state. */
  reset(): void;
}
