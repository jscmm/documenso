import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { isSignupEnabledForProvider, isSignupPageDisabled, isSignupPageEnabled } from './auth';

const SIGNUP_ENV_KEYS = [
  'NEXT_PUBLIC_DISABLE_SIGNUP',
  'NEXT_PUBLIC_DISABLE_EMAIL_PASSWORD_SIGNUP',
  'NEXT_PUBLIC_DISABLE_GOOGLE_SIGNUP',
  'NEXT_PUBLIC_DISABLE_MICROSOFT_SIGNUP',
  'NEXT_PUBLIC_DISABLE_OIDC_SIGNUP',
  'NEXT_PUBLIC_DISABLE_SIGNUP_PAGE',
] as const;

describe('signup page flags', () => {
  const originalEnv: Partial<Record<(typeof SIGNUP_ENV_KEYS)[number], string | undefined>> = {};

  beforeEach(() => {
    for (const key of SIGNUP_ENV_KEYS) {
      originalEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of SIGNUP_ENV_KEYS) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
  });

  it('keeps the public signup page enabled by default', () => {
    expect(isSignupPageDisabled()).toBe(false);
    expect(isSignupPageEnabled({ google: false, microsoft: false, oidc: false })).toBe(true);
  });

  it('hides the signup page when NEXT_PUBLIC_DISABLE_SIGNUP_PAGE is true without blocking OIDC account creation', () => {
    process.env.NEXT_PUBLIC_DISABLE_EMAIL_PASSWORD_SIGNUP = 'true';
    process.env.NEXT_PUBLIC_DISABLE_GOOGLE_SIGNUP = 'true';
    process.env.NEXT_PUBLIC_DISABLE_MICROSOFT_SIGNUP = 'true';
    process.env.NEXT_PUBLIC_DISABLE_SIGNUP_PAGE = 'true';

    expect(isSignupPageDisabled()).toBe(true);
    expect(isSignupPageEnabled({ google: false, microsoft: false, oidc: true })).toBe(false);
    expect(isSignupEnabledForProvider('oidc')).toBe(true);
    expect(isSignupEnabledForProvider('email')).toBe(false);
  });

  it('exposes the signup page when only OIDC signup is enabled and NEXT_PUBLIC_DISABLE_SIGNUP_PAGE is unset', () => {
    process.env.NEXT_PUBLIC_DISABLE_EMAIL_PASSWORD_SIGNUP = 'true';
    process.env.NEXT_PUBLIC_DISABLE_GOOGLE_SIGNUP = 'true';
    process.env.NEXT_PUBLIC_DISABLE_MICROSOFT_SIGNUP = 'true';

    expect(isSignupPageDisabled()).toBe(false);
    expect(isSignupPageEnabled({ google: false, microsoft: false, oidc: true })).toBe(true);
  });

  it('disables the signup page when NEXT_PUBLIC_DISABLE_SIGNUP is true', () => {
    process.env.NEXT_PUBLIC_DISABLE_SIGNUP = 'true';

    expect(isSignupPageDisabled()).toBe(false);
    expect(isSignupPageEnabled({ google: true, microsoft: true, oidc: true })).toBe(false);
    expect(isSignupEnabledForProvider('oidc')).toBe(false);
  });

  it('treats non-true values of NEXT_PUBLIC_DISABLE_SIGNUP_PAGE as enabled', () => {
    process.env.NEXT_PUBLIC_DISABLE_SIGNUP_PAGE = 'false';

    expect(isSignupPageDisabled()).toBe(false);
    expect(isSignupPageEnabled({ google: false, microsoft: false, oidc: false })).toBe(true);
  });
});
