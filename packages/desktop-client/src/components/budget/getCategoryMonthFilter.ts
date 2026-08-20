export function getCategoryMonthFilter(categoryId: string, month: string) {
  return {
    category: categoryId,
    date: { $transform: '$month' as const, $eq: month },
  };
}
