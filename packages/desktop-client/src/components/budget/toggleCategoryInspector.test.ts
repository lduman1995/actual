import { describe, expect, it } from 'vitest';

import { toggleCategoryInspector } from './toggleCategoryInspector';

describe('toggleCategoryInspector', () => {
  it('opens the inspector for a category and month', () => {
    expect(
      toggleCategoryInspector(null, { categoryId: 'food', month: '2026-08' }),
    ).toEqual({ categoryId: 'food', month: '2026-08' });
  });

  it('closes when the same category and month are selected again', () => {
    expect(
      toggleCategoryInspector(
        { categoryId: 'food', month: '2026-08' },
        { categoryId: 'food', month: '2026-08' },
      ),
    ).toBeNull();
  });

  it('switches to a different category or month', () => {
    expect(
      toggleCategoryInspector(
        { categoryId: 'food', month: '2026-08' },
        { categoryId: 'rent', month: '2026-08' },
      ),
    ).toEqual({ categoryId: 'rent', month: '2026-08' });

    expect(
      toggleCategoryInspector(
        { categoryId: 'food', month: '2026-08' },
        { categoryId: 'food', month: '2026-07' },
      ),
    ).toEqual({ categoryId: 'food', month: '2026-07' });
  });
});
