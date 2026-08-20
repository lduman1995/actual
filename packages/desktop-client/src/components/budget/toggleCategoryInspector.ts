export type CategoryInspectorTarget = {
  categoryId: string;
  month: string;
};

export function toggleCategoryInspector(
  current: CategoryInspectorTarget | null,
  next: CategoryInspectorTarget,
): CategoryInspectorTarget | null {
  if (
    current != null &&
    current.categoryId === next.categoryId &&
    current.month === next.month
  ) {
    return null;
  }

  return next;
}
