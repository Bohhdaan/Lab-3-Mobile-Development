# Spendly

Spendly is a personal expense and budget tracker built with **React Native**, **Expo**, **Redux Toolkit** and **React Navigation** (JavaScript).

Project 3 for the course "Development of software applications for mobile devices".

## Features

- **Home dashboard**: greeting and avatar, month selector, total balance, monthly income and expenses, budget progress with remaining amount, cumulative spending chart compared with the budget, category overview, recent transactions and an add button.
- **Transactions**: history grouped by date, search, filters by type (All / Expenses / Income) and category. Tap a transaction to see its details.
- **Add / edit transaction**: expense or income, amount input with validation and quick-add chips, category grid, description, date selector, optional note.
- **Statistics**: Week / Month / Year periods, change compared with the previous period, donut chart by category with percentages, top categories, income vs expenses, a chart of the last 7 days and a monthly spending chart.
- **Budgets**: monthly total budget, spent and remaining amounts, category budgets with progress bars, warnings when a budget is near its limit (≥ 80%) or exceeded, editing of all limits.
- **Profile**: user card, monthly summary, currency selection, a live exchange-rate preview, theme info and app info.
- **Transaction details**: amount, type, category, description, date, ID, timestamps, share of the category's spending, budget usage, edit, and delete with a confirmation step.
- **Category details**: monthly total, category budget, 6-month trend and the category's transactions.
- **Settings**: display name, currency, budget settings, notification preferences, app information, and resetting the demo data.
- **Exchange rates**: real network request, currency converter and your balance shown in other currencies.

The app starts with about 12 months of realistic sample data. Your changes are saved on the device with AsyncStorage.

## Tech stack and requirements

| Requirement | Implementation |
| --- | --- |
| Redux | Redux Toolkit store (`src/redux/store.js`) with the slices `transactions`, `budget`, `settings`, `ui` and `rates`. Memoised selectors are in `src/redux/selectors.js`. |
| Network request | `src/api/exchangeRates.js` calls `https://open.er-api.com/v6/latest/{CURRENCY}`. It runs through the `fetchExchangeRates` async thunk and has loading, error and retry states. |
| Stack navigator | `src/navigation/RootNavigator.js` uses a native stack for AddTransaction, TransactionDetails, CategoryDetails, EditBudget, Settings and ExchangeRates. |
| Tab navigator | `src/navigation/MainTabs.js` has the tabs Home, Transactions, Statistics, Budgets and Profile. |
| Custom UI | A dark design system in `src/theme`, reusable components in `src/components`, and SVG charts in `src/components/charts`. |

Redux actions: `addTransaction`, `updateTransaction`, `removeTransaction`, `setMonthlyBudget`, `setCategoryBudget`, `setAllBudgets`, `setCurrency`, `setUserName`, `toggleNotification`, `toggleBudgetWarnings`, `setSelectedMonth`, `showToast`, `resetDemoData`, `hydrateState`, and `fetchExchangeRates` (thunk).

## Project structure

```
App.js
src/
  api/          exchange-rate API client
  components/   reusable UI components and charts
  constants/    categories, currencies, app info
  hooks/        useMoney, useExchangeRates
  navigation/   stack and tab navigators
  redux/        store, slices, selectors, persistence
  screens/      11 screens
  theme/        colours, spacing, typography
  utils/        dates, formatting, statistics, validation, sample data
```

## Installation and running

Requirements: Node.js 20 or newer, and the **Expo Go** app on a phone (iOS or Android). The phone and the computer must be on the same network.

```bash
npm install
npx expo start
```

Scan the QR code with the Camera app (iOS) or with Expo Go (Android).

If the phone cannot reach the computer, use tunnel mode:

```bash
npx expo start --tunnel
```

Other useful commands:

```bash
npx expo lint          # ESLint
npx expo-doctor        # dependency / config checks
npx expo export --platform ios      # build the iOS JS bundle
npx expo export --platform android  # build the Android JS bundle
```

## Notes

- Exchange rates need an internet connection. If the request fails, an error and a Retry button are shown.
- Amounts are stored in the selected display currency. Changing the currency changes how amounts are formatted. The converter uses live rates to convert between currencies.
- Notification switches are saved as preferences only. The app does not schedule real push notifications.
