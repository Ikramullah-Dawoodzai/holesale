# Wholesale Management System — Architecture Proposal

Status: architecture approved. Implementation order was changed at the user's request to deliver and review the frontend before connecting backend APIs.

## Product and visual direction

- Wholesale inventory and business management with a barcode-first POS.
- Currency defaults to AFN; all amounts are stored as decimal monetary values, never binary floating-point values. Currency is configurable in business settings.
- English, Pashto, and Afghan Dari interface. A language selector saves the signed-in user's preference to `User.preferences.locale` (`en`, `ps`, or `fa-AF`); the choice is restored at next sign-in. English uses LTR; Pashto and Dari use RTL, including navigation, forms, tables, and POS layout. UI translations are application resources. Product names, customer names, and transaction records remain business data and are not rewritten when a user changes interface language.
- The supplied POS reference guides the visual system: clean white panels, pale green surfaces, saturated green primary actions, light neutral canvas, subtle borders/shadows, and compact readable typography. Adapt the restaurant catalog into wholesale product/category browsing and checkout.
- POS sidebar begins as an icon rail and reveals labels on hover/focus, with a restrained transition. Tables use clear density, sticky headings, sortable columns, search/filter controls, responsive overflow, pagination, and useful empty/loading/error states. Keyboard navigation and touch sizing are part of the design.

## Application architecture

### Frontend

React + Vite, TypeScript, Tailwind CSS, React Router, Axios, TanStack Query, React Hook Form + Zod, Motion/Framer Motion, Lucide, Recharts, and Socket.IO client. GSAP is reserved for a specific experience that needs timeline animation. Shared layout, table, form, dialog, toast, and permission-aware action components live in reusable modules.

Routes are grouped by feature: dashboard, products, categories, inventory, POS, sales, purchases, customers, suppliers, finance, reports, settings, and `/customer-display`. Server state is fetched through API modules and TanStack Query; UI language is loaded from the user's saved preference. Protected routes enforce permissions in the UI while the API independently enforces authorization.

### Backend

Node.js + Express, TypeScript, Mongoose, MongoDB Atlas, JWT access/refresh authentication, bcrypt password hashing, Zod request validation, Socket.IO, and structured request/error logging. Feature modules own routes, schemas, validation, services, and persistence. Shared middleware handles authentication, permission checks, validation, rate limiting, security headers, CORS, request IDs, and consistent API errors.

Secrets and environment-specific configuration are not committed. Upload metadata is stored in MongoDB; product media is stored through a Cloudinary adapter so storage can be configured without changing product or POS logic.

### Hardware-independent POS boundary

The cashier POS accepts scanner input through a scanner adapter. Initial adapters are keyboard-emulating HID scanners (USB, Bluetooth HID, and wireless USB receiver devices) and a development simulation mode. The handler recognizes configured terminators and scanner-like input bursts without stealing ordinary keyboard use; manual search remains available. A future dedicated-device adapter can be added without changing cart, checkout, or inventory services. Actual device compatibility remains unverified until physical hardware is purchased and tested.

Each POS terminal has a configured terminal ID and a paired customer-display room. The cashier opens `/customer-display?terminal=...` in a separate window, moves it to the second monitor or separate LAN device, and enables full-screen mode. Browser display placement requires user action/permission; the app will not claim to choose a secondary monitor automatically. Socket.IO sends only a minimal active-cart projection to that terminal's room, reconnects and resends the latest state, and never sends admin or cost data. A welcome/idle screen is shown when no cart is active.

Scanning and editing a cart never changes stock. Checkout rechecks availability and atomically commits sale, payment, stock balance changes, and stock movement records where MongoDB transaction support is enabled. Repeated payment requests use an idempotency key. Failed checkout leaves the cart available for recovery; abandoned carts do not create sales.

## MongoDB model proposal

All business-owned documents carry `businessId`; branch-scoped records also carry `branchId` where relevant. This keeps the initial deployment suitable for one business while preserving a safe path to multiple branches or tenants. ObjectId references are used for relationships. Frequently needed historical display values are snapshotted on sale/purchase lines so later product edits do not rewrite past invoices.

| Collection | Main relationships and design |
| --- | --- |
| `Business` | Name, AFN currency setting, timezone, locale defaults, tax configuration, invoice numbering settings. |
| `Branch` | Business reference, branch identity and operating settings. |
| `User` | Business/branch scope, credentials, role reference, active state, `preferences.locale` (`en` or `ps`), last login. |
| `Role` | Business scope and configurable permission keys; built-in role templates seed Super Admin, Admin, Manager, Sales Staff, and Inventory Staff. |
| `Product` | Business scope, name, SKU, product code, indexed barcode array, category/subcategory, brand, description, media references, unit, purchase/wholesale/optional retail prices, min/max levels, supplier, active status, expiry/lot tracking configuration, soft-delete metadata. |
| `Category` | Business scope, optional parent category, name, description, image, active state. Subcategories are categories with a parent reference. |
| `Brand` / `Unit` | Business-scoped reference data; configurable units and conversion rules. |
| `Customer` / `Supplier` | Business scope, contact and business details, tax ID, notes, credit terms/limit. Opening balances are recorded as ledger entries, not silently mixed with later transactions. |
| `Warehouse` | Business and branch references, location metadata. |
| `InventoryBalance` | One record per business + warehouse + product, with on-hand and reserved quantities. Compound unique index; updated atomically during committed stock events. |
| `Sale` | Invoice number, business/branch/customer/cashier/terminal references, embedded immutable line snapshots, totals, discount/tax breakdown, status, payment summary, idempotency key, timestamps. |
| `Purchase` | Supplier and receiving metadata, embedded immutable line snapshots, totals, status, payment summary, timestamps. Draft/ordered purchases do not increase stock; receiving does. |
| `Payment` | Business, party, sale or purchase reference, direction, amount, method, reference, status, idempotency key, timestamp. Append-only financial event; corrections use reversal records. |
| `Expense` | Business/branch, category, amount, payment method, description, creator, timestamp, soft-delete/audit metadata. |
| `BusinessTransaction` | The unified, searchable business ledger/feed. One append-only record per financial event with business/branch, event type (`sale`, `purchase`, `expense`, `otherIncome`, `paymentReceived`, `paymentMade`, `openingBalance`, `reversal`), signed amount, currency (AFN by default), effective date, party/product-document references, status, actor, idempotency key, and optional reversal reference. This is the main transaction table for the unified screen and reports; it stores references and compact display snapshots, not duplicate invoice line items. |
| `StockMovement` | Append-only product/warehouse movement with source type/id, quantity delta, before/after balance, actor, reason, timestamp. Supports adjustment, sale, return, receipt, and transfer audit. |
| `PosTerminal` | Business/branch, terminal identifier, label, scanner mode/configuration, customer display pairing secret/room identity. |
| `Notification` / `ActivityLog` | Business/user scope, event type, minimal payload, read state or actor/action/target metadata, indexed creation time. |

Sale and purchase line items are embedded within their owning transaction to keep invoice reads atomic and efficient. If a measured workload later requires independent line-item analytics, aggregation and a derived reporting store can be added without changing invoice history. Inventory is held per warehouse in `InventoryBalance`, rather than a single product stock field, so stock does not become ambiguous across locations.

### Unified transaction entry and posting flow

The `BusinessTransaction` collection is the main all-business transaction register, but it is not a catch-all replacement for operational records. A cashier or employee enters a business event once through its appropriate form (sale/POS, received purchase, expense, other income, or payment). The API writes the source document and its linked financial, party-ledger, and stock records in one MongoDB transaction where supported; the unified register is then available automatically for the all-transactions table and reports. Employees never re-enter the same sale as a separate income record.

For example, selling one Alokozay energy drink creates a `Sale` invoice with its immutable product/price/quantity line, a `BusinessTransaction` sale event, a `StockMovement` decrement, and (when collected) a linked `Payment`, all in one commit. A credit sale also updates the customer's receivable balance. A received purchase creates a purchase document, supplier payable/payment event, and stock receipt. An expense or other income creates its own source record and ledger event. Each linked record has `sourceType`/`sourceId` plus `businessId` and `branchId`; idempotency keys prevent duplicate posting. Corrections are made by return or reversal events, never by silently editing posted history. Stock and financial reports aggregate the appropriate records so a sale and its cash payment are not counted twice as revenue.

### Index and query strategy

- Unique compound indexes scoped by business: product SKU, product code when present, category name/parent, invoice number, terminal ID, and barcode values (unique multikey where the product/barcode rules permit).
- Inventory balance unique index on `{ businessId, warehouseId, productId }`; supporting indexes for product and warehouse lookups.
- Sales/purchases indexed by `{ businessId, createdAt }`, status, customer/supplier, and invoice number. Payments and stock movements indexed by business + date + relevant party/product/source.
- Server-side cursor or page-based pagination with stable sort keys; validate page sizes. Search starts with indexed exact SKU/barcode/product code, with carefully scoped text search for names.
- Dashboard and reports aggregate committed sales, purchases, payments, expenses, and balances from MongoDB. No hardcoded dashboard totals. Any later caching is derived and invalidatable, never the financial source of truth.

## API and real-time boundaries

REST namespaces: `/api/auth`, `/api/users`, `/api/roles`, `/api/products`, `/api/categories`, `/api/brands`, `/api/units`, `/api/customers`, `/api/suppliers`, `/api/warehouses`, `/api/inventory`, `/api/sales`, `/api/purchases`, `/api/payments`, `/api/expenses`, `/api/income`, `/api/transactions` (unified ledger list/details), `/api/reports`, `/api/notifications`, and `/api/pos-terminals`.

Barcode lookup is an authenticated business-scoped exact match. The POS cart is client state until checkout; server validation is authoritative. Socket.IO is used only for terminal-scoped customer display synchronization and connection status, not as the source of truth for sales.

## Delivery phases

1. Confirm the architecture and working business defaults. **Approved.**
2. Build the frontend shell, visual design system, bilingual interface, and responsive navigation first. **In progress.**
3. Present dashboard, products, POS, and customer-display UI previews; revise the screens from client feedback before API wiring.
4. Complete remaining module screens and reusable tables/forms.
5. Finalize MongoDB schemas, indexes, transaction boundaries, and seed/migration plan.
6. Implement backend foundation, authentication, permissions, and APIs, then connect frontend data and user-language preference.
7. Build financial reporting, notifications, and audit views against committed transaction data.
8. Refine accessibility, responsiveness, animation, and operational hardening.
9. Verify workflows, including transaction consistency and hardware-independent scanner/display flows. Physical compatibility is verified only after devices are available.
10. Prepare deployment, backups, monitoring, and recovery runbooks.

## Decisions to confirm before implementation

Proposed working defaults, pending client confirmation:

1. One business with one branch at launch; keep `businessId`/`branchId` scoping so branches can be added.
2. Quantity-based stock at launch, with optional expiry on products; enable lot/serial tracking only if required by the client's goods.
3. Cloud-hosted API and database with internet required for checkout; local-network/offline sale synchronization requires a separate conflict/reconciliation design.
4. Tax rates and inclusive/exclusive behavior are configurable in business settings and must be confirmed against the client's accounting requirements.
5. MongoDB Atlas replica set deployment is required for multi-document transactions.

The architecture and five working defaults above are approved. Implementation follows the frontend-first sequence listed above; backend APIs remain a later phase.
