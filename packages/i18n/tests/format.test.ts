// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { formatMessage } from '../src/index.js';

describe('formatMessage', () => {
  it('replaces named {placeholder} tokens with parameter values', () => {
    expect(formatMessage('Hello, {name}!', { name: 'Tarsier' })).toBe('Hello, Tarsier!');
    expect(
      formatMessage('{name} has {count} messages ({name})', {
        name: 'Ada',
        count: 4,
      }),
    ).toBe('Ada has 4 messages (Ada)');
    expect(formatMessage('No tokens here', { name: 'Ada' })).toBe('No tokens here');
    expect(formatMessage('Inserted {value}', { value: '{name}', name: 'Ada' })).toBe(
      'Inserted {name}',
    );
  });

  it('leaves missing parameters as the original placeholder', () => {
    expect(formatMessage('Hello, {name}!', {})).toBe('Hello, {name}!');
    expect(formatMessage('Hello, {name}!')).toBe('Hello, {name}!');
    expect(formatMessage('{present} {missing}', { present: 'yes' })).toBe('yes {missing}');
  });

  it('escapes literal braces with doubled braces and keeps values verbatim', () => {
    expect(formatMessage('Use {{braces}} literally')).toBe('Use {braces} literally');
    expect(formatMessage('{{name}} is not {name}', { name: 'Ada' })).toBe('{name} is not Ada');
    expect(formatMessage('{{{name}}}', { name: 'Ada' })).toBe('{Ada}');
    expect(formatMessage('{html}', { html: '<script>alert(1)</script>' })).toBe(
      '<script>alert(1)</script>',
    );
  });

  it('supports plural and select formatting', () => {
    const template = '{count, plural, =0 {No items} one {# item} other {# items}}';
    expect(formatMessage(template, { count: 0 })).toBe('No items');
    expect(formatMessage(template, { count: 1 })).toBe('1 item');
    expect(formatMessage(template, { count: 3 })).toBe('3 items');

    const select = '{role, select, admin {Admin} member {Member} other {Guest}}';
    expect(formatMessage(select, { role: 'admin' })).toBe('Admin');
    expect(formatMessage(select, { role: 'member' })).toBe('Member');
    expect(formatMessage(select, { role: 'unknown' })).toBe('Guest');

    expect(
      formatMessage('{count, plural, one {{name} has # item} other {{name} has # items}}', {
        count: 2,
        name: 'Ada',
      }),
    ).toBe('Ada has 2 items');
  });
});
