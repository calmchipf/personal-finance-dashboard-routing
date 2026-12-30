# Personal Finance Dashboard — Assignment 3

A continuation of the personal finance dashboard developed in Assignments 1 and 2. Assignment 3 focuses on reactive asynchronous data processing, advanced client-side routing and role-based access control. The application uses a deterministic dataset of 10,000 synthetic transactions.

## Run locally

Requirements: Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

Open the URL displayed by Vite and select a demo user role.

To run the tests, check the code and build the application:

```bash
npm test
npm run lint
npm run build
```

## Routing architecture

```mermaid
flowchart TD
    Browser["BrowserRouter"] --> Login["/login"]
    Browser --> Guard["ProtectedRoute"]
    Guard --> Layout["Shared Layout + Outlet"]
    Layout --> Dashboard["/dashboard"]
    Layout --> TX["/transactions"]
    TX --> List["Transaction list"]
    TX --> Detail["/:transactionId"]
    TX --> AddGuard["Add permission"]
    AddGuard --> New["/new"]
    Layout --> ReportGuard["Reports permission"]
    ReportGuard --> Reports["/reports"]
    Layout --> SettingsGuard["Settings permission"]
    SettingsGuard --> Settings["/settings"]
    Layout --> Forbidden["/forbidden"]
    Layout --> NotFound["* (404)"]
    Guard -. no role .-> Login
    AddGuard -. denied .-> Forbidden
    ReportGuard -. denied .-> Forbidden
    SettingsGuard -. denied .-> Forbidden
```

React Router manages navigation through nested routes and a shared layout. Route components are loaded using React.lazy and Suspense.

Search and filter values are stored in URL query parameters. For example:

`/transactions?q=Food&type=expense&month=2026-12&sort=amount-desc`

Individual transactions can be opened through dynamic routes such as `/transactions/42`. Filter parameters are retained when opening a transaction and returning to the list. Filters also remain available after refreshing the page.

## Roles and permissions

| Feature | Administrator | Manager | Regular User |
|---|---|---|---|
| Dashboard | Yes | Yes | Yes |
| Transaction search and details | Yes | Yes | Yes |
| Add transaction | Yes | Yes | No |
| Delete transaction | Yes | No | No |
| Monthly reports | Yes | Yes | No |
| Budget and theme settings | Yes | No | No |

The ProtectedRoute component checks the selected role before rendering a protected page. Navigation links are displayed according to permissions, and asynchronous transaction mutations also perform permission checks.

Unauthorized access redirects the user to the 403 page. Users without a selected role are redirected to the sign-in page.

## Reactive data processing

Redux Toolkit manages the application state using configureStore, createSlice and createAsyncThunk. Transaction search, transaction details, dashboard summaries and reports have independent request states: idle, loading, success and error.

```mermaid
flowchart LR
    UI["Search and filters"] --> D["300 ms debounce"]
    D --> T["createAsyncThunk"]
    T --> API["Asynchronous mock API"]
    API --> R["Redux slice"]
    R --> Result["Loading / results / error"]
    UI -. filter change .-> Cancel["Abort previous request"]
    Cancel --> T
```

Search requests are debounced to prevent unnecessary calls during typing. When search parameters change or a component unmounts, the previous request is cancelled. Request IDs are checked in the reducer to prevent outdated responses from overwriting newer data.

The mock API introduces asynchronous delays and supports simulated failures. The error state can be tested using the Simulate API error button, followed by Retry.

Adding or deleting transactions updates the mock dataset and triggers a refresh of active data views. The transaction table uses memoization and fixed-height virtualization to limit unnecessary rendering.

## Project structure

- `src/app` — Redux store, permissions, filters, request handling and routing components.
- `src/services` — synthetic transaction data and asynchronous API simulation.
- `src/features` — dashboard, transactions, reports and settings components.
- `src/shared` — financial utilities and reusable request state components.
- `tests` — automated tests.
- `docs/screenshots` — application screenshots from Chromium verification.

## Verification

The application was installed and verified locally using the following commands:

| Check | Result |
|---|---|
| npm ci | Successful |
| npm test | 2 tests passed |
| npm run lint | Passed |
| npm run build | Successful |

The tests cover the permission matrix, URL filters, asynchronous request lifecycle, cancellation, error handling, transaction details and mutations. The production build generates separate chunks for lazy-loaded routes.

Screenshots demonstrating application functionality and access control are available in `docs/screenshots`.

## Limitations

This application uses a local mock API and demo role selection rather than real backend authentication. Client-side access control is not a substitute for server-side authorization.

Transaction data resets after a full page reload. Budget and theme settings are stored in local storage, and the selected role is stored in session storage. The synthetic fixture has the same schema and number of records as Assignment 2, but the exact transaction values differ.

The dependency audit reported four vulnerabilities (three high and one critical); these require review before production use.

## AI use acknowledgment

AI assisted with code suggestions and documentation. The application was installed, run and verified locally.
