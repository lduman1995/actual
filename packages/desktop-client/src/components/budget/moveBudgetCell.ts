export type BudgetCellPosition = {
  categoryId: string;
  month: string;
};

export type MoveBudgetCellDirection = 'up' | 'down' | 'left' | 'right';

type CategoryLike = {
  id: string;
  hidden?: boolean | null;
  is_income?: boolean | null;
};

type GroupLike = {
  id: string;
  hidden?: boolean | null;
  categories?: CategoryLike[] | null;
};

export function getEditableBudgetCategoryIds(
  groups: GroupLike[],
  options: {
    collapsedGroupIds: string[];
    showHiddenCategories: boolean;
    includeIncome: boolean;
  },
): string[] {
  const ids: string[] = [];

  for (const group of groups) {
    if (group.hidden && !options.showHiddenCategories) {
      continue;
    }

    if (options.collapsedGroupIds.includes(group.id)) {
      continue;
    }

    for (const category of group.categories ?? []) {
      if (category.hidden && !options.showHiddenCategories) {
        continue;
      }

      if (!options.includeIncome && category.is_income) {
        continue;
      }

      ids.push(category.id);
    }
  }

  return ids;
}

export function moveBudgetCell(
  current: BudgetCellPosition,
  direction: MoveBudgetCellDirection,
  months: string[],
  categoryIds: string[],
): BudgetCellPosition {
  const categoryIndex = categoryIds.indexOf(current.categoryId);
  const monthIndex = months.indexOf(current.month);

  if (categoryIndex === -1 || monthIndex === -1) {
    return current;
  }

  switch (direction) {
    case 'up':
      return {
        ...current,
        categoryId: categoryIds[Math.max(0, categoryIndex - 1)],
      };
    case 'down':
      return {
        ...current,
        categoryId:
          categoryIds[Math.min(categoryIds.length - 1, categoryIndex + 1)],
      };
    case 'left':
      return {
        ...current,
        month: months[Math.max(0, monthIndex - 1)],
      };
    case 'right':
      return {
        ...current,
        month: months[Math.min(months.length - 1, monthIndex + 1)],
      };
    default:
      return current;
  }
}
