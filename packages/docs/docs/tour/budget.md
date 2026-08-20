# The Budget

This view lets you manage your budget. You'll find more information about envelope budgeting with Actual in [Budgeting](../budgeting/index.md).

![Budget overview](/img/a-tour-of-actual/tour-budget-overview.webp)

The maximum number of months you can see at any one time is defined by the width of your screen.

You can choose how many months to display by clicking on the corresponding number of calendar icons in the top left corner.

![Budget calendar icons](/img/a-tour-of-actual/tour-budget-calendar.webp)

Based on this, you can then choose which months to show:

![Budget months to show](/img/a-tour-of-actual/tour-budget-calendar-choose.webp)

## Budget Views

The top bar has two views of the same budget:

- **Spreadsheet** shows Budgeted, Spent, and Balance across one or more months. This is the default, and it is the view to use when you are assigning money. The table fills the page, with a compact month bar (month name and To Budget) above the grid. Click a budgeted amount and use the arrow keys to move between cells. Hold Alt and press the left or right arrow to change which months are shown.
- **Available** shows one month at a time, with each category's leftover balance as the main number and spent as secondary text. Use this for a mid-week check of what you can still spend. Switch back to Spreadsheet to change budgeted amounts. In this view, the left and right arrow keys still move between months.

Your choice is remembered on this device.

## Budget Status

If the month you are looking at has problems, a strip appears above the budget table:

- **Overspent categories** — a category balance is below zero. Choose **Cover** to move money from another category (or from To Budget).
- **Overbudgeted** — you assigned more money than you have available. Choose **Cover** to pull money back from a category.
- **Uncategorized transactions** — choose **Categorize** to finish assigning those transactions.

The strip is hidden when there is nothing to fix. If more than one month is visible, it follows the current month when that month is on screen; otherwise it follows the leftmost month, and the month name is shown so you can tell which month it refers to.

## The Month Header

In **Spreadsheet** view, each month has a compact bar: the month name, To Budget (or Saved, in tracking budgets), a note, and a menu. Hover the bar and click the chevron to show extra totals underneath.

In **Available** view, the month header is a larger card. The screenshots below show that card:

- Clicking on the note icon lets you add a note. Actual fully supports Markdown and the note will be rendered according to your Markdown when the cursor is hovering over the note.
- You can minimize the header by clicking on the chevrons (seen in the yellow box).
- Clicking on the three vertical dots lets you execute the following functions on that month's budget categories:
  - Copy last month's budget.
  - Set budgets to zero.
  - Set budgets to 3 month average.
  - Set budgets to 6 month average.
  - Set budgets to 12 month average.

![Budget header expanded](/img/a-tour-of-actual/tour-budget-top-expanded.webp)

When the top is minimized, you can still access the same functionality as when the top section is expanded.

![Budget header minimized](/img/a-tour-of-actual/tour-budget-top-minimized.webp)

Here's the rendered Markdown when you hover over the note.

![Budget header note with Markdown](/img/a-tour-of-actual/tour-budget-top-note-hover.webp)

## The Budget Table

### Left side - category section

The budget detail section lists all your categories and their grouping. The image below shows two expense category groups, _Usual Expenses_ and _Bills_, along with the income categories.

Clicking on the three vertical dots (in the yellow box) allows you to toggle hidden categories, expand all or collapse all category groups.

When you hover over a category group (outlined by the green box), you can add a new category to the group by clicking the + icon or add a note by clicking the note icon. All notes on the Budget page support full Markdown. The dropdown will allow you to toggle between hide or show the _category group_, rename or delete the group.

Categories (as seen in the purple box) have the same functionality as groups: hide, rename and delete. You can also add a note here, with information specific to the category.

![Budget table detail](/img/a-tour-of-actual/tour-budget-details.webp)

### The middle - the budget section

This is the juicy part of the user interface; this is where you work with your budgeted numbers.

We have three columns under a month heading: _Budgeted_, _Spent_, and _Balance_.

- _Budgeted_ is how much money we allocated to this category that month.
- The _Spent_ column displays how much we spent in a month. Click a spent amount to see that category's transactions for the month beside the budget table. Choose **Open in accounts** if you want the full register instead. Click the same spent amount again, or press Escape, to close the panel.
- The _Balance_ is the difference between the _Budgeted_ and the _Spent_ columns + what was left over from the previous month (as a rule of thumb).

You work with the _Budgeted_ column to manipulate your budget: You can enter a number or use a dropdown which will populate the entry based on a
_copy of last month's budget_, or the previous 3-month, 6-month or yearly average. Notes can be added to each budget entry, also.
