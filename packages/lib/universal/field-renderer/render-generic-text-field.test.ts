import { describe, expect, it } from 'vitest';

import { fitLabelFontSize } from './render-generic-text-field';

describe('fitLabelFontSize', () => {
  it('keeps the requested font size when the label fits comfortably', () => {
    expect(
      fitLabelFontSize({
        fontSize: 12,
        naturalWidth: 38,
        availableWidth: 60,
        fieldHeight: 24,
      }),
    ).toBe(12);
  });

  it('scales down the label font size when a narrow box would clip the text', () => {
    expect(
      fitLabelFontSize({
        fontSize: 12,
        naturalWidth: 42,
        availableWidth: 32,
        fieldHeight: 20,
      }),
    ).toBe(9.1);
  });

  it('clamps to the minimum readable size for ultra-narrow boxes', () => {
    expect(
      fitLabelFontSize({
        fontSize: 12,
        naturalWidth: 50,
        availableWidth: 10,
        fieldHeight: 16,
      }),
    ).toBe(7);
  });

  it('respects short box heights', () => {
    expect(
      fitLabelFontSize({
        fontSize: 14,
        naturalWidth: 30,
        availableWidth: 80,
        fieldHeight: 12,
      }),
    ).toBe(9);
  });
});
