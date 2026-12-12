import { FieldType } from '@prisma/client';
import { describe, expect, it } from 'vitest';

import { getFieldBorderDash, OPTIONAL_FIELD_BORDER_DASH } from './field-generic-items';

describe('getFieldBorderDash', () => {
  it('returns a dashed border for uninserted optional initials in sign and edit modes', () => {
    const field = {
      type: FieldType.INITIALS,
      inserted: false,
      fieldMeta: { type: 'initials' as const, required: false },
    };

    expect(getFieldBorderDash(field, 'sign')).toEqual(OPTIONAL_FIELD_BORDER_DASH);
    expect(getFieldBorderDash(field, 'edit')).toEqual(OPTIONAL_FIELD_BORDER_DASH);
  });

  it('returns a solid border for required initials', () => {
    expect(
      getFieldBorderDash(
        {
          type: FieldType.INITIALS,
          inserted: false,
          fieldMeta: null,
        },
        'sign',
      ),
    ).toEqual([]);

    expect(
      getFieldBorderDash(
        {
          type: FieldType.INITIALS,
          inserted: false,
          fieldMeta: { type: 'initials' as const, fontSize: 16 },
        },
        'sign',
      ),
    ).toEqual([]);

    expect(
      getFieldBorderDash(
        {
          type: FieldType.INITIALS,
          inserted: false,
          fieldMeta: { type: 'initials' as const, required: true },
        },
        'edit',
      ),
    ).toEqual([]);
  });

  it('returns a solid border once an optional initials field is inserted', () => {
    expect(
      getFieldBorderDash(
        {
          type: FieldType.INITIALS,
          inserted: true,
          fieldMeta: { type: 'initials' as const, required: false },
        },
        'sign',
      ),
    ).toEqual([]);
  });

  it('returns a dashed border for uninserted optional text and checkbox fields, and solid when required or readOnly', () => {
    expect(
      getFieldBorderDash(
        {
          type: FieldType.TEXT,
          inserted: false,
          fieldMeta: { type: 'text' as const, required: false },
        },
        'sign',
      ),
    ).toEqual(OPTIONAL_FIELD_BORDER_DASH);

    expect(
      getFieldBorderDash(
        {
          type: FieldType.CHECKBOX,
          inserted: false,
          fieldMeta: { type: 'checkbox' as const, required: false, direction: 'vertical' as const, values: [] },
        },
        'sign',
      ),
    ).toEqual(OPTIONAL_FIELD_BORDER_DASH);

    expect(
      getFieldBorderDash(
        {
          type: FieldType.TEXT,
          inserted: false,
          fieldMeta: { type: 'text' as const, required: true },
        },
        'sign',
      ),
    ).toEqual([]);

    expect(
      getFieldBorderDash(
        {
          type: FieldType.TEXT,
          inserted: false,
          fieldMeta: {
            type: 'text' as const,
            readOnly: true,
            required: false,
            text: 'Prefilled',
          },
        },
        'sign',
      ),
    ).toEqual([]);
  });

  it('returns a solid border for always-required fields and in export mode', () => {
    expect(
      getFieldBorderDash(
        {
          type: FieldType.SIGNATURE,
          inserted: false,
          fieldMeta: null,
        },
        'sign',
      ),
    ).toEqual([]);

    expect(
      getFieldBorderDash(
        {
          type: FieldType.INITIALS,
          inserted: false,
          fieldMeta: { type: 'initials' as const, required: false },
        },
        'export',
      ),
    ).toEqual([]);
  });
});
