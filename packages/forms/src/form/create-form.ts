// Typed reactive form controller backed by @jobet1995/reactivity signals.
import { batch, createSignal } from '@jobet1995/reactivity';
import type { Accessor } from '@jobet1995/reactivity';
import type { FieldName, FieldState, Form, FormOptions } from './form-types.js';
import type { ValidationResult, Validator } from '../validation/validation-types.js';

const DEFAULT_VALIDATION_MESSAGE = 'Invalid value.';

interface InternalField {
  readonly initial: unknown;
  readonly value: Accessor<unknown>;
  readonly setValue: (value: unknown) => void;
  readonly touched: Accessor<boolean>;
  readonly setTouched: (value: boolean) => void;
  readonly error: Accessor<string | null>;
  readonly setError: (value: string | null) => void;
  readonly validators: readonly Validator<unknown>[];
  version: number;
  validationToken: number;
}

function errorMessage(caught: unknown): string {
  if (caught instanceof Error && caught.message.length > 0) {
    return caught.message;
  }
  const text = String(caught);
  return text.length > 0 ? text : DEFAULT_VALIDATION_MESSAGE;
}

function resultMessage(result: ValidationResult): string | null {
  if (result.valid) return null;
  return typeof result.message === 'string' ? result.message : DEFAULT_VALIDATION_MESSAGE;
}

/**
 * Creates a typed form controller.
 *
 * Values, touched flags, and error messages are stored in signals so reads
 * through `values()` and `field()` automatically track reactive dependencies.
 * Validators within a field run sequentially in declaration order (awaiting
 * async validators); the first error message is retained for the field.
 */
export function createForm<TValues extends object>(options: FormOptions<TValues>): Form<TValues> {
  const initialRecord = options.initialValues as unknown as Record<string, unknown>;
  const fieldNames = Object.keys(initialRecord);
  const validatorsByField = options.validators as unknown as
    Readonly<Record<string, readonly Validator<unknown>[] | undefined>> | undefined;
  const fields = new Map<string, InternalField>();

  for (const name of fieldNames) {
    const initialValue = initialRecord[name];
    const [value, setValueSignal] = createSignal<unknown>(initialValue, {
      name: `form.${name}.value`,
    });
    const [touched, setTouchedSignal] = createSignal<boolean>(false, {
      name: `form.${name}.touched`,
    });
    const [error, setErrorSignal] = createSignal<string | null>(null, {
      name: `form.${name}.error`,
    });
    const fieldValidators = validatorsByField?.[name] ?? [];

    fields.set(name, {
      initial: initialValue,
      value,
      // Always use an updater so function-valued fields are not interpreted
      // as signal updater functions.
      setValue(next: unknown): void {
        setValueSignal(() => next);
      },
      touched,
      setTouched: setTouchedSignal,
      error,
      setError: setErrorSignal,
      validators: [...fieldValidators],
      version: 0,
      validationToken: 0,
    });
  }

  function requireField(name: string): InternalField {
    const field = fields.get(name);
    if (field === undefined) {
      throw new Error(`@jobet1995/forms: unknown field "${name}".`);
    }
    return field;
  }

  function snapshotValues(): TValues {
    const snapshot: Record<string, unknown> = {};
    for (const name of fieldNames) {
      const field = requireField(name);
      snapshot[name] = field.value();
    }
    return snapshot as unknown as TValues;
  }

  async function validateField(field: InternalField): Promise<string | null> {
    const value = field.value();
    const token = ++field.validationToken;
    const version = field.version;
    let firstError: string | null = null;

    for (const validator of field.validators) {
      let result: ValidationResult;
      try {
        result = await validator(value);
      } catch (caught) {
        if (firstError === null) firstError = errorMessage(caught);
        continue;
      }
      const message = resultMessage(result);
      if (firstError === null && message !== null) {
        firstError = message;
      }
    }

    // Only publish a result if this is the latest validation and the value
    // has not changed while async validators were running.
    if (field.validationToken === token && field.version === version) {
      field.setError(firstError);
    }
    return firstError;
  }

  async function validate(): Promise<boolean> {
    let valid = true;
    for (const name of fieldNames) {
      const field = requireField(name);
      const error = await validateField(field);
      if (error !== null) valid = false;
    }
    return valid;
  }

  async function submit(): Promise<void> {
    const valid = await validate();
    if (!valid) return;
    const submitHandler = options.onSubmit;
    if (submitHandler === undefined) return;
    await submitHandler(snapshotValues());
  }

  function reset(): void {
    batch(() => {
      for (const name of fieldNames) {
        const field = requireField(name);
        field.version += 1;
        field.validationToken += 1;
        field.setValue(field.initial);
        field.setError(null);
        field.setTouched(false);
      }
    });
  }

  return {
    values(): TValues {
      return snapshotValues();
    },

    field<K extends FieldName<TValues>>(name: K): FieldState<TValues[K]> {
      const field = requireField(name);
      const value = field.value();
      const error = field.error();
      const touched = field.touched();
      const dirty = !Object.is(value, field.initial);
      return {
        value: value as TValues[K],
        error,
        touched,
        dirty,
      };
    },

    setValue<K extends FieldName<TValues>>(name: K, value: TValues[K]): void {
      const field = requireField(name);
      field.version += 1;
      field.setValue(value);
    },

    setTouched<K extends FieldName<TValues>>(name: K, touched: boolean): void {
      const field = requireField(name);
      field.setTouched(touched);
    },

    validate,
    submit,
    reset,
  };
}
