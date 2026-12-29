import { describe, expectTypeOf, it } from 'vitest';
import { createForm, email, required } from '@tarsierjs/forms';
import type { Form, ValidationResult, Validator } from '@tarsierjs/forms';
import { createHead, renderHead } from '@tarsierjs/head';
import type { HeadManager } from '@tarsierjs/head';
import { createI18n, formatMessage } from '@tarsierjs/i18n';
import type { I18n, I18nOptions } from '@tarsierjs/i18n';
import {
  composeMiddleware,
  createGraphQLHandler,
  createRestRouter,
  createServer,
} from '@tarsierjs/server';
import type { ApiHandler, GraphQLHandler, RestRouter, TarsierServer } from '@tarsierjs/server';

describe('application feature types', () => {
  it('types forms and validators', () => {
    const form = createForm({
      initialValues: { email: '' },
      validators: { email: [required(), email()] },
    });
    expectTypeOf(form).toEqualTypeOf<Form<{ email: string }>>();
    expectTypeOf<Validator<string>>().returns.toEqualTypeOf<
      ValidationResult | Promise<ValidationResult>
    >();
  });

  it('types i18n', () => {
    const options: I18nOptions = {
      locale: 'en',
      messages: { en: { greeting: 'Hello, {name}!' } },
    };
    expectTypeOf(createI18n(options)).toEqualTypeOf<I18n>();
    expectTypeOf(formatMessage('Hello, {name}!', { name: 'Tarsier' })).toEqualTypeOf<string>();
    expectTypeOf<I18n['locale']>().toEqualTypeOf<() => string>();
  });

  it('types head management', () => {
    expectTypeOf(createHead({ defaultTitle: 'Tarsier.js' })).toEqualTypeOf<HeadManager>();
    expectTypeOf(renderHead({ title: 'Home', entries: [] })).toEqualTypeOf<string>();
  });

  it('types server APIs', () => {
    expectTypeOf(createRestRouter([])).toEqualTypeOf<RestRouter>();
    expectTypeOf(createServer()).toEqualTypeOf<TarsierServer>();
    expectTypeOf(createGraphQLHandler({ schema: {} })).toEqualTypeOf<GraphQLHandler>();
    expectTypeOf(
      composeMiddleware([], () => ({ status: 204, headers: {}, body: null })),
    ).toEqualTypeOf<ApiHandler>();
  });
});
