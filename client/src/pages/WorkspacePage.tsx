import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Boxes, ChartNoAxesCombined, ChevronDown, CircleAlert, Coins, ListFilter, Package, ReceiptText, Search, Settings2, Tags, Truck, Users, WalletCards } from 'lucide-react';
import { useLanguage } from '../App';
import type { MessageKey } from '../i18n';

const icons = { inventory: Boxes, categories: Tags, sales: ReceiptText, purchases: Truck, customers: Users, suppliers: Users, finance: WalletCards, reports: ChartNoAxesCombined, settings: Settings2 };
type Workspace = keyof typeof icons;
type Row = { id: string; primary: string; secondary?: string; code?: string; group?: string; date?: string; quantity?: string; amount?: string; status: MessageKey; attention?: boolean };
type Column = { label: MessageKey; field: keyof Row; align?: 'end' };
type ModuleConfig = { title: MessageKey; description: MessageKey; columns: Column[]; rows: Row[]; metrics: { label: MessageKey; value: string; icon: 'box' | 'coins' | 'alert' | 'receipt' }[] };

const metricsIcon = { box: Package, coins: Coins, alert: CircleAlert, receipt: ReceiptText };
const translatableValues = new Set(['grains', 'oils', 'beverages', 'household', 'cannedGoods', 'salesLabel', 'purchasesLabel', 'customers', 'inventory', 'finance', 'pos', 'business', 'team', 'cash', 'bank', 'wholesale', 'retail', 'expenses', 'paid', 'pending', 'partial', 'inStock', 'lowStock', 'outOfStock', 'reorder']);
const moduleData: Record<Workspace, ModuleConfig> = {
  inventory: {
    title: 'inventory', description: 'inventoryTableSubtitle',
    columns: [{ label: 'productName', field: 'primary' }, { label: 'sku', field: 'code' }, { label: 'category', field: 'group' }, { label: 'stock', field: 'quantity', align: 'end' }, { label: 'status', field: 'status' }],
    rows: [
      { id: '1', primary: 'Premium Basmati Rice', secondary: '5 kg bag', code: 'GRN-1024', group: 'grains', quantity: '124 bags', status: 'inStock' },
      { id: '2', primary: 'Sunflower Cooking Oil', secondary: '5 liter bottle', code: 'OIL-2041', group: 'oils', quantity: '48 bottles', status: 'inStock' },
      { id: '3', primary: 'Green Tea — 100 bags', secondary: 'Carton', code: 'BEV-3098', group: 'beverages', quantity: '62 cartons', status: 'inStock' },
      { id: '4', primary: 'Red Lentils', secondary: '5 kg bag', code: 'GRN-1033', group: 'grains', quantity: '17 bags', status: 'lowStock', attention: true },
      { id: '5', primary: 'Tomato Paste Case', secondary: '12 cans', code: 'CAN-5110', group: 'cannedGoods', quantity: '9 cases', status: 'reorder', attention: true },
      { id: '6', primary: 'Mineral Water 12-pack', secondary: 'Case', code: 'BEV-3021', group: 'beverages', quantity: '39 cases', status: 'inStock' },
    ],
    metrics: [{ label: 'totalProducts', value: '248', icon: 'box' }, { label: 'inStock', value: '216', icon: 'receipt' }, { label: 'lowStock', value: '24', icon: 'alert' }, { label: 'outOfStock', value: '8', icon: 'coins' }],
  },
  categories: {
    title: 'categories', description: 'categoriesTableSubtitle',
    columns: [{ label: 'category', field: 'primary' }, { label: 'subcategory', field: 'secondary' }, { label: 'totalProducts', field: 'quantity', align: 'end' }, { label: 'status', field: 'status' }],
    rows: [
      { id: '1', primary: 'grains', secondary: 'Rice, lentils, beans', quantity: '42', status: 'inStock' },
      { id: '2', primary: 'oils', secondary: 'Cooking and edible oils', quantity: '28', status: 'inStock' },
      { id: '3', primary: 'beverages', secondary: 'Tea, water, drinks', quantity: '36', status: 'inStock' },
      { id: '4', primary: 'household', secondary: 'Cleaning and home care', quantity: '51', status: 'inStock' },
      { id: '5', primary: 'cannedGoods', secondary: 'Canned and packaged food', quantity: '19', status: 'inStock' },
    ],
    metrics: [{ label: 'categories', value: '18', icon: 'box' }, { label: 'totalProducts', value: '248', icon: 'receipt' }, { label: 'activeCategories', value: '16', icon: 'coins' }, { label: 'emptyCategories', value: '2', icon: 'alert' }],
  },
  sales: {
    title: 'sales', description: 'salesTableSubtitle',
    columns: [{ label: 'invoice', field: 'code' }, { label: 'customer', field: 'primary' }, { label: 'date', field: 'date' }, { label: 'payment', field: 'group' }, { label: 'amount', field: 'amount', align: 'end' }, { label: 'status', field: 'status' }],
    rows: [
      { id: '1', code: 'INV-2409', primary: 'Balkh Market', secondary: 'Wholesale customer', date: 'Today, 10:42 AM', group: 'cash', amount: '؋ 18,350', status: 'paid' },
      { id: '2', code: 'INV-2408', primary: 'Ahmad Store', secondary: 'Retail partner', date: 'Today, 09:18 AM', group: 'bank', amount: '؋ 12,600', status: 'partial', attention: true },
      { id: '3', code: 'INV-2407', primary: 'Kabul Grocers', secondary: 'Wholesale customer', date: 'Yesterday', group: 'cash', amount: '؋ 27,400', status: 'paid' },
      { id: '4', code: 'INV-2406', primary: 'Sahar Foods', secondary: 'Wholesale customer', date: 'Yesterday', group: 'bank', amount: '؋ 8,900', status: 'pending', attention: true },
      { id: '5', code: 'INV-2405', primary: 'City Corner Shop', secondary: 'Retail partner', date: 'Nov 27, 2026', group: 'cash', amount: '؋ 6,250', status: 'paid' },
    ],
    metrics: [{ label: 'totalSales', value: '1,284', icon: 'receipt' }, { label: 'revenue', value: '؋ 482,650', icon: 'coins' }, { label: 'paid', value: '؋ 401,200', icon: 'box' }, { label: 'pending', value: '؋ 81,450', icon: 'alert' }],
  },
  purchases: {
    title: 'purchases', description: 'purchasesTableSubtitle',
    columns: [{ label: 'invoice', field: 'code' }, { label: 'suppliers', field: 'primary' }, { label: 'date', field: 'date' }, { label: 'items', field: 'quantity', align: 'end' }, { label: 'amount', field: 'amount', align: 'end' }, { label: 'status', field: 'status' }],
    rows: [
      { id: '1', code: 'PUR-1082', primary: 'Afghan Foods Ltd.', secondary: 'Kabul', date: 'Today, 08:35 AM', quantity: '14 items', amount: '؋ 84,200', status: 'paid' },
      { id: '2', code: 'PUR-1081', primary: 'Balkh Wholesale Co.', secondary: 'Mazar-i-Sharif', date: 'Yesterday', quantity: '8 items', amount: '؋ 52,600', status: 'pending', attention: true },
      { id: '3', code: 'PUR-1080', primary: 'Ariana Distribution', secondary: 'Kabul', date: 'Nov 27, 2026', quantity: '11 items', amount: '؋ 63,450', status: 'partial', attention: true },
      { id: '4', code: 'PUR-1079', primary: 'Eastern Supply Group', secondary: 'Jalalabad', date: 'Nov 26, 2026', quantity: '6 items', amount: '؋ 31,800', status: 'paid' },
    ],
    metrics: [{ label: 'totalPurchases', value: '386', icon: 'receipt' }, { label: 'purchaseValue', value: '؋ 294,800', icon: 'coins' }, { label: 'paid', value: '؋ 226,450', icon: 'box' }, { label: 'pending', value: '؋ 68,350', icon: 'alert' }],
  },
  customers: {
    title: 'customers', description: 'customersTableSubtitle',
    columns: [{ label: 'customer', field: 'primary' }, { label: 'phone', field: 'code' }, { label: 'customerType', field: 'group' }, { label: 'lastSale', field: 'date' }, { label: 'outstandingBalance', field: 'amount', align: 'end' }],
    rows: [
      { id: '1', primary: 'Balkh Market', secondary: 'Wholesale account', code: '+93 70 123 4567', group: 'wholesale', date: 'Today', amount: '؋ 0', status: 'paid' },
      { id: '2', primary: 'Ahmad Store', secondary: 'Retail partner', code: '+93 79 245 1020', group: 'retail', date: 'Today', amount: '؋ 4,200', status: 'partial', attention: true },
      { id: '3', primary: 'Kabul Grocers', secondary: 'Wholesale account', code: '+93 78 440 2381', group: 'wholesale', date: 'Yesterday', amount: '؋ 0', status: 'paid' },
      { id: '4', primary: 'Sahar Foods', secondary: 'Wholesale account', code: '+93 77 901 4520', group: 'wholesale', date: 'Nov 27', amount: '؋ 8,900', status: 'pending', attention: true },
    ],
    metrics: [{ label: 'totalCustomers', value: '436', icon: 'receipt' }, { label: 'wholesale', value: '284', icon: 'box' }, { label: 'outstandingBalance', value: '؋ 81,450', icon: 'alert' }, { label: 'newThisMonth', value: '32', icon: 'coins' }],
  },
  suppliers: {
    title: 'suppliers', description: 'suppliersTableSubtitle',
    columns: [{ label: 'suppliers', field: 'primary' }, { label: 'phone', field: 'code' }, { label: 'location', field: 'group' }, { label: 'lastPurchase', field: 'date' }, { label: 'outstandingBalance', field: 'amount', align: 'end' }],
    rows: [
      { id: '1', primary: 'Afghan Foods Ltd.', secondary: 'Primary supplier', code: '+93 20 220 1840', group: 'Kabul', date: 'Today', amount: '؋ 0', status: 'paid' },
      { id: '2', primary: 'Balkh Wholesale Co.', secondary: 'Grains and pulses', code: '+93 79 800 2110', group: 'Mazar-i-Sharif', date: 'Yesterday', amount: '؋ 52,600', status: 'pending', attention: true },
      { id: '3', primary: 'Ariana Distribution', secondary: 'Beverages', code: '+93 70 145 2288', group: 'Kabul', date: 'Nov 27', amount: '؋ 21,150', status: 'partial', attention: true },
      { id: '4', primary: 'Eastern Supply Group', secondary: 'Household goods', code: '+93 60 055 1754', group: 'Jalalabad', date: 'Nov 26', amount: '؋ 0', status: 'paid' },
    ],
    metrics: [{ label: 'totalSuppliers', value: '68', icon: 'receipt' }, { label: 'activeSuppliers', value: '61', icon: 'box' }, { label: 'outstandingBalance', value: '؋ 68,350', icon: 'alert' }, { label: 'purchaseValue', value: '؋ 294,800', icon: 'coins' }],
  },
  finance: {
    title: 'finance', description: 'financeTableSubtitle',
    columns: [{ label: 'transaction', field: 'code' }, { label: 'date', field: 'date' }, { label: 'category', field: 'group' }, { label: 'party', field: 'primary' }, { label: 'payment', field: 'secondary' }, { label: 'amount', field: 'amount', align: 'end' }],
    rows: [
      { id: '1', code: 'TRX-8041', primary: 'Balkh Market', secondary: 'cash', group: 'salesLabel', date: 'Today, 10:42 AM', amount: '+ ؋ 18,350', status: 'paid' },
      { id: '2', code: 'TRX-8040', primary: 'Afghan Foods Ltd.', secondary: 'bank', group: 'purchasesLabel', date: 'Today, 08:35 AM', amount: '− ؋ 84,200', status: 'pending' },
      { id: '3', code: 'TRX-8039', primary: 'Shop rent', secondary: 'cash', group: 'expenses', date: 'Yesterday', amount: '− ؋ 22,000', status: 'partial' },
      { id: '4', code: 'TRX-8038', primary: 'Ahmad Store', secondary: 'cash', group: 'paymentReceived', date: 'Yesterday', amount: '+ ؋ 8,400', status: 'paid' },
      { id: '5', code: 'TRX-8037', primary: 'Delivery service', secondary: 'cash', group: 'expenses', date: 'Nov 27, 2026', amount: '− ؋ 2,500', status: 'partial' },
    ],
    metrics: [{ label: 'revenue', value: '؋ 482,650', icon: 'coins' }, { label: 'expenses', value: '؋ 96,400', icon: 'receipt' }, { label: 'netProfit', value: '؋ 128,240', icon: 'box' }, { label: 'outstandingBalance', value: '؋ 149,800', icon: 'alert' }],
  },
  reports: {
    title: 'reports', description: 'reportsTableSubtitle',
    columns: [{ label: 'report', field: 'primary' }, { label: 'category', field: 'group' }, { label: 'dateRange', field: 'date' }, { label: 'updated', field: 'secondary' }, { label: 'status', field: 'status' }],
    rows: [
      { id: '1', primary: 'Sales summary', group: 'salesLabel', date: 'This month', secondary: 'Today, 10:00 AM', status: 'paid' },
      { id: '2', primary: 'Stock valuation', group: 'inventory', date: 'As of today', secondary: 'Today, 09:30 AM', status: 'paid' },
      { id: '3', primary: 'Purchase history', group: 'purchasesLabel', date: 'This month', secondary: 'Yesterday', status: 'paid' },
      { id: '4', primary: 'Customer balances', group: 'customers', date: 'As of today', secondary: 'Yesterday', status: 'paid' },
    ],
    metrics: [{ label: 'reports', value: '12', icon: 'receipt' }, { label: 'salesLabel', value: '4', icon: 'coins' }, { label: 'inventory', value: '3', icon: 'box' }, { label: 'updated', value: 'Today', icon: 'alert' }],
  },
  settings: {
    title: 'settings', description: 'settingsTableSubtitle',
    columns: [{ label: 'setting', field: 'primary' }, { label: 'description', field: 'secondary' }, { label: 'group', field: 'group' }, { label: 'status', field: 'status' }],
    rows: [
      { id: '1', primary: 'Business profile', secondary: 'Business name, address and contact details', group: 'business', status: 'inStock' },
      { id: '2', primary: 'Branches and warehouses', secondary: 'Storage locations and branch configuration', group: 'inventory', status: 'inStock' },
      { id: '3', primary: 'Users and permissions', secondary: 'Staff access and role permissions', group: 'team', status: 'inStock' },
      { id: '4', primary: 'Currency and tax', secondary: 'AFN currency and tax preferences', group: 'finance', status: 'inStock' },
      { id: '5', primary: 'POS terminals', secondary: 'Cashier and customer display pairing', group: 'pos', status: 'inStock' },
    ],
    metrics: [{ label: 'business', value: 'Dawoodzai', icon: 'box' }, { label: 'location', value: 'Kabul', icon: 'receipt' }, { label: 'currency', value: 'AFN', icon: 'coins' }, { label: 'language', value: '3', icon: 'alert' }],
  },
};

function fieldText(row: Row, field: keyof Row, t: (key: MessageKey) => string) {
  const value = row[field];
  if (typeof value === 'string' && (field === 'status' || translatableValues.has(value))) return t(value as MessageKey);
  return typeof value === 'string' ? value : '—';
}

export function WorkspacePage({ titleKey }: { titleKey: Workspace; icon: Workspace }) {
  const { t } = useLanguage();
  const config = moduleData[titleKey];
  const Icon = icons[titleKey];
  const [query, setQuery] = useState('');
  const [attentionOnly, setAttentionOnly] = useState(false);
  const filtered = useMemo(() => config.rows.filter((row) => {
    const searchable = [row.primary, row.secondary, row.code, row.group, row.quantity, row.amount, row.date].filter(Boolean).map((value) => value && translatableValues.has(value) ? t(value as MessageKey) : value).join(' ');
    const matchesQuery = searchable.toLowerCase().includes(query.trim().toLowerCase());
    return matchesQuery && (!attentionOnly || row.attention);
  }), [attentionOnly, config.rows, query, t]);

  return <div className="workspace-page">
    <div className="page-heading module-heading">
      <div><div className="eyebrow"><span className="eyebrow-dot" />{t('dataPreview')}</div><h1>{t(config.title)}</h1><p>{t(config.description)}</p></div>
      <div className="module-heading-mark"><Icon size={22} strokeWidth={1.8} /></div>
    </div>

    <motion.div className="module-metric-grid" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045 } } }}>
      {config.metrics.map((metric, index) => { const MetricIcon = metricsIcon[metric.icon]; return <motion.div className="module-metric-card panel" key={metric.label} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }} transition={{ duration: .24, ease: 'easeOut' }}>
        <span className={`module-metric-icon metric-tone-${index}`}><MetricIcon size={17} /></span><span className="module-metric-label">{t(metric.label)}</span><strong>{metric.value}</strong>
      </motion.div>; })}
    </motion.div>

    <motion.section className="module-table-panel panel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .26, delay: .08, ease: 'easeOut' }}>
      <div className="module-table-header"><div className="module-table-title"><span className="module-table-icon"><Icon size={17} /></span><div><h2>{t(config.title)} {t('records')}</h2><p>{t(config.description)}</p></div><span className="module-record-count">{filtered.length}</span></div>
        <div className="module-table-tools"><label className="module-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')} aria-label={t('search')} /></label>
          <button className={`module-filter-button ${attentionOnly ? 'is-active' : ''}`} onClick={() => setAttentionOnly((value) => !value)} aria-pressed={attentionOnly}><ListFilter size={15} />{t(attentionOnly ? 'allRecords' : 'needsAttention')}<ChevronDown size={14} /></button>
        </div>
      </div>
      <div className="table-scroll module-table-scroll"><table className="data-table module-data-table"><thead><tr>{config.columns.map((column) => <th className={column.align === 'end' ? 'align-end' : ''} key={column.label}>{t(column.label)}</th>)}</tr></thead>
        <tbody>{filtered.map((row, index) => <motion.tr key={row.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .18, delay: index * .025 }}>
          {config.columns.map((column, colIndex) => <td className={`${column.align === 'end' ? 'align-end' : ''} ${colIndex === 0 ? 'module-primary-cell' : ''}`} key={column.label}>
            {column.field === 'status' ? <span className={`status-pill ${row.status === 'paid' || row.status === 'inStock' ? 'status-paid' : row.status === 'partial' ? 'status-partial' : 'status-pending'}`}><i />{fieldText(row, 'status', t)}</span> : column.field === 'primary' ? <div className="module-name-cell"><b>{fieldText(row, 'primary', t)}</b>{row.secondary && config.columns.some((entry) => entry.field === 'primary') && <small>{fieldText(row, 'secondary', t)}</small>}</div> : fieldText(row, column.field, t)}
          </td>)}
        </motion.tr>)}</tbody>
      </table>
      {filtered.length === 0 && <div className="module-empty-state"><Search size={21} /><b>{t('noMatchingRecords')}</b><span>{t('searchCatalog')}</span></div>}
      </div>
      <div className="module-table-footer"><span>{t('showing')} <b>{filtered.length}</b> {t('of')} <b>{config.rows.length}</b> {t('records')}</span><span className="module-preview-label"><i />{t('previewRowsOnly')}</span></div>
    </motion.section>
    <div className="preview-note"><span className="preview-dot" />{t('backendOnly')}</div>
  </div>;
}
