import { describe, expect, test } from 'bun:test';
import { getLanding } from '../../src/content';
import { landingSchema } from '../../src/content/schema';

describe('landing content', () => {
  test('both locale files satisfy the schema', () => {
    expect(() => getLanding('en')).not.toThrow();
    expect(() => getLanding('nl')).not.toThrow();
  });

  test('schema rejects invalid content', () => {
    const result = landingSchema.safeParse({ brand: '' });
    expect(result.success).toBe(false);
  });

  test('schema rejects a malformed resume URL', () => {
    const valid = getLanding('en');
    expect(
      landingSchema.safeParse({
        ...valid,
        resume: { ...valid.resume, href: 'not-a-url' },
      }).success,
    ).toBe(false);
  });

  test('the headline is the slogan in both locales', () => {
    expect(getLanding('en').slogan).toBe('coding with the speed of sweet');
    expect(getLanding('nl').slogan).toBe('coding with the speed of sweet');
  });

  test('statutory details are the real registrations, not placeholders', () => {
    for (const loc of ['en', 'nl'] as const) {
      const f = getLanding(loc).footer;
      expect(f.kvk).toBe('KvK 93231474');
      expect(f.btw).toBe('BTW NL866320520B01');
    }
  });

  test('the schema rejects a placeholder registration', () => {
    const valid = getLanding('en');
    expect(
      landingSchema.safeParse({ ...valid, footer: { ...valid.footer, kvk: 'KvK 0000000' } })
        .success,
    ).toBe(false);
    expect(
      landingSchema.safeParse({ ...valid, footer: { ...valid.footer, btw: 'BTW 866320520B01' } })
        .success,
    ).toBe(false);
  });

  test('404 copy is present in both locales', () => {
    expect(getLanding('en').notFound.homeLabel).toBe('Go to the homepage');
    expect(getLanding('nl').notFound.homeLabel).toBe('Naar de homepage');
  });

  test('the schema rejects empty 404 copy', () => {
    const valid = getLanding('en');
    expect(
      landingSchema.safeParse({ ...valid, notFound: { ...valid.notFound, heading: '' } }).success,
    ).toBe(false);
  });

  test('resume link is locale-matched', () => {
    expect(getLanding('en').resume.href).toBe('https://jeroenwever.com/');
    expect(getLanding('nl').resume.href).toBe('https://jeroenwever.com/nl/');
  });
});
