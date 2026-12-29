import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  APP_COMPANY_DETAILS,
  APP_DESCRIPTION,
  APP_NAME,
  BRANDING_ICON_URL,
  BRANDING_LOGO_URL,
  getSupportEmail,
  HIDE_POWERED_BY,
  IS_CUSTOM_APP_BRANDING,
  NEXT_PRIVATE_SIGNING_REASON,
  resolveBrandingAssetUrl,
  SOURCE_CODE_URL,
} from './app';

describe('NEXT_PRIVATE_SIGNING_REASON', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('defaults to the Documenso signing reason', () => {
    vi.stubEnv('NEXT_PRIVATE_SIGNING_REASON', undefined);

    expect(NEXT_PRIVATE_SIGNING_REASON()).toBe('Signed by Documenso');
  });

  it('uses the default for an empty signing reason', () => {
    vi.stubEnv('NEXT_PRIVATE_SIGNING_REASON', '');

    expect(NEXT_PRIVATE_SIGNING_REASON()).toBe('Signed by Documenso');
  });

  it('uses the configured signing reason verbatim', () => {
    vi.stubEnv('NEXT_PRIVATE_SIGNING_REASON', 'Signed by Objective');

    expect(NEXT_PRIVATE_SIGNING_REASON()).toBe('Signed by Objective');
  });
});

const BRANDING_ENV_KEYS = [
  'NEXT_PUBLIC_WEBAPP_URL',
  'NEXT_PUBLIC_BASE_PATH',
  'NEXT_PUBLIC_SOURCE_CODE_URL',
  'NEXT_PUBLIC_APP_NAME',
  'NEXT_PUBLIC_APP_DESCRIPTION',
  'NEXT_PUBLIC_BRANDING_LOGO_URL',
  'NEXT_PUBLIC_BRANDING_ICON_URL',
  'NEXT_PUBLIC_APP_COMPANY_DETAILS',
  'NEXT_PUBLIC_HIDE_POWERED_BY',
  'NEXT_PUBLIC_SUPPORT_EMAIL',
] as const;

describe('instance branding and source code constants', () => {
  const originalEnv: Partial<Record<(typeof BRANDING_ENV_KEYS)[number], string | undefined>> = {};

  beforeEach(() => {
    for (const key of BRANDING_ENV_KEYS) {
      originalEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of BRANDING_ENV_KEYS) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
  });

  it('keeps stock Documenso defaults when branding env vars are unset', () => {
    expect(APP_NAME()).toBe('Documenso');
    expect(IS_CUSTOM_APP_BRANDING()).toBe(false);
    expect(APP_DESCRIPTION()).toBeUndefined();
    expect(BRANDING_LOGO_URL()).toBeUndefined();
    expect(BRANDING_ICON_URL()).toBeUndefined();
    expect(APP_COMPANY_DETAILS()).toBeUndefined();
    expect(HIDE_POWERED_BY()).toBe(false);
    expect(getSupportEmail()).toBe('support@documenso.com');
    expect(SOURCE_CODE_URL()).toBe('https://github.com/documenso/documenso');
  });

  it('reads custom app name, metadata, logo, company details, support email, and source URL', () => {
    process.env.NEXT_PUBLIC_APP_NAME = '  Acme Sign  ';
    process.env.NEXT_PUBLIC_APP_DESCRIPTION = 'Sign documents with Acme Sign.';
    process.env.NEXT_PUBLIC_BRANDING_LOGO_URL = '/static/logo.png';
    process.env.NEXT_PUBLIC_BRANDING_ICON_URL = '/favicon-32x32.png';
    process.env.NEXT_PUBLIC_APP_COMPANY_DETAILS = 'Acme Corp\\n123 Main St';
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL = 'support@example.com';
    process.env.NEXT_PUBLIC_SOURCE_CODE_URL = 'https://github.com/example/documenso';

    expect(APP_NAME()).toBe('Acme Sign');
    expect(IS_CUSTOM_APP_BRANDING()).toBe(true);
    expect(APP_DESCRIPTION()).toBe('Sign documents with Acme Sign.');
    expect(BRANDING_LOGO_URL()).toBe('/static/logo.png');
    expect(BRANDING_ICON_URL()).toBe('/favicon-32x32.png');
    expect(APP_COMPANY_DETAILS()).toBe('Acme Corp\\n123 Main St');
    expect(HIDE_POWERED_BY()).toBe(true);
    expect(getSupportEmail()).toBe('support@example.com');
    expect(SOURCE_CODE_URL()).toBe('https://github.com/example/documenso');
  });

  it('allows hiding powered-by badges independently of app name', () => {
    process.env.NEXT_PUBLIC_HIDE_POWERED_BY = 'true';

    expect(IS_CUSTOM_APP_BRANDING()).toBe(false);
    expect(HIDE_POWERED_BY()).toBe(true);
  });

  it('resolves relative branding asset URLs against base path and preserves absolute URLs', () => {
    process.env.NEXT_PUBLIC_BASE_PATH = '/esign';

    expect(resolveBrandingAssetUrl(undefined)).toBeUndefined();
    expect(resolveBrandingAssetUrl('/static/logo.png')).toBe('/esign/static/logo.png');
    expect(resolveBrandingAssetUrl('static/logo.png')).toBe('/esign/static/logo.png');
    expect(resolveBrandingAssetUrl('https://cdn.example.com/logo.svg')).toBe('https://cdn.example.com/logo.svg');
  });
});
