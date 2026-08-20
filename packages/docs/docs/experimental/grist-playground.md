# Grist Playground

<ExperimentalFeatureWarning />

The Grist playground copies your budget numbers into a [Grist](https://www.getgrist.com/) spreadsheet so you can sort, filter, and pivot them. It does **not** replace the Budget page, and nothing you type in Grist is saved back to Actual.

Grist is a separate spreadsheet app. Actual loads it from a third-party CDN in your browser, then feeds it a dump of budgeted, spent, and leftover amounts for each category and month.

## Turning the Playground On

The Grist playground is an experimental feature, so it stays off until you enable it:

1. Open **Settings** from the sidebar.
2. Click **Show advanced settings**.
3. Open **Experimental features** and acknowledge the warning.
4. Tick **Grist playground**.

## Opening the Playground

1. Go to **Reports** in the sidebar.
2. Click **Grist playground**.
3. Wait for Actual to dump the last 24 months of budget numbers, then for Grist to finish loading. The first load can take a while because Grist brings in a large spreadsheet engine.

You can also search for **Grist playground** in the command bar.

:::warning
This dump is one-way. Edits, formulas, and views you create in Grist live only in that session. Reload the dump, close the page, or refresh the browser and they are gone.
:::

## What You Get

Each row is one category in one month, with these columns:

- **Category Group** and **Category**
- **Income** and **Hidden**
- **Month**
- **Budgeted**, **Spent**, and **Balance** (leftover)

Amounts are ordinary numbers, so Grist can total and pivot them. Expense spending is usually negative, matching the Budget page.

Use **Download CSV** if you would rather open the dump in another spreadsheet, or if Grist itself does not load.

## Things to Keep in Mind

- **Your numbers leave Actual's own files.** They stay in the browser, but Grist and its engine are fetched from a third-party CDN. Do not enable this on a machine where that network request is not acceptable.
- **Chromium works best.** Actual pages use strict browser isolation. Grist is shown in a special frame that Chromium understands; other browsers may fail to load it. The CSV download still works.
- **It is not the Budget page.** You cannot assign money, move funds, or change categories from Grist.
- **Only the last 24 months are dumped**, ending at this month. Older history is left out on purpose so the dump stays a manageable size.

## Related

- [Experimental features](./index.md) — how flags work, and why they can be removed.
- [Reports index](../reports/index.md) — other report types.
- [Budget page](../tour/budget.md) — the live budget table this dump is copied from.
