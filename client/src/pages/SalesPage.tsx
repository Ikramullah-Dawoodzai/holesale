import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownLeft, ArrowUpRight, CircleCheck, Clock3, FileText, Plus, Search, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../App';
import type { MessageKey } from '../i18n';

type SaleStatus = 'paid' | 'partial' | 'pending';
type Sale = { invoice: string; customer: string; type: string; date: string; method: 'cash' | 'bank'; total: number; status: SaleStatus };

const sales: Sale[] = [
  { invoice: 'INV-2409', customer: 'Balkh Market', type: 'wholesale', date: 'Today, 10:42 AM', method: 'cash', total: 18350, status: 'paid' },
  { invoice: 'INV-2408', customer: 'Ahmad Store', type: 'retail', date: 'Today, 09:18 AM', method: 'bank', total: 12600, status: 'partial' },
  { invoice: 'INV-2407', customer: 'Kabul Grocers', type: 'wholesale', date: 'Yesterday', method: 'cash', total: 27400, status: 'paid' },
  { invoice: 'INV-2406', customer: 'Sahar Foods', type: 'wholesale', date: 'Yesterday', method: 'bank', total: 8900, status: 'pending' },
  { invoice: 'INV-2405', customer: 'City Corner Shop', type: 'retail', date: 'Nov 27, 2026', method: 'cash', total: 6250, status: 'paid' },
];

const formatAfn = (amount: number) => `AFN ${amount.toLocaleString('en-US')}`;

export function SalesPage() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | SaleStatus>('all');
  const filtered = useMemo(() => sales.filter((sale) => {
    const matchesText = `${sale.invoice} ${sale.customer}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesText && (filter === 'all' || sale.status === filter);
  }), [filter, query]);
  const outstanding = sales.filter((sale) => sale.status !== 'paid').reduce((sum, sale) => sum + sale.total, 0);
  const paidCount = sales.filter((sale) => sale.status === 'paid').length;
  const tabs: { value: 'all' | SaleStatus; label: string }[] = [
    { value: 'all', label: t('allRecords') }, { value: 'paid', label: t('paid') },
    { value: 'partial', label: t('partial') }, { value: 'pending', label: t('pending') },
  ];

  return <div className="sales-page">
    <div className="page-heading sales-page-heading">
      <div><div className="eyebrow"><span className="eyebrow-dot" />{t('dataPreview')}</div><h1>{t('sales')}</h1><p>{t('salesTableSubtitle')}</p></div>
      <Link to="/pos" className="button button-primary sales-new-button"><Plus size={18}/>{t('newSale')}</Link>
    </div>

    <div className="sales-summary-grid">
      <div className="sales-summary-card"><span className="sales-summary-icon green"><FileText size={19}/></span><div><small>{t('totalSales')}</small><strong>{sales.length}</strong><span>{t('manualSalesPreviewLabel')}</span></div></div>
      <div className="sales-summary-card"><span className="sales-summary-icon blue"><CircleCheck size={19}/></span><div><small>{t('paid')}</small><strong>{paidCount}</strong><span>{t('invoicesPaidLabel')}</span></div></div>
      <div className="sales-summary-card"><span className="sales-summary-icon amber"><Clock3 size={19}/></span><div><small>{t('outstandingBalance')}</small><strong>{formatAfn(outstanding)}</strong><span>{t('followUpNeededLabel')}</span></div></div>
    </div>

    <motion.section className="sales-list-panel panel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
      <div className="sales-list-heading"><div className="sales-list-title"><span className="sales-list-mark"><ShoppingBag size={18}/></span><div><h2>{t('salesHistoryTitle')}</h2><p>{t('salesHistorySubtitle')}</p></div></div><label className="sales-search"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('searchInvoiceCustomer')} aria-label={t('searchInvoiceCustomer')}/></label></div>
      <div className="sales-filter-row" role="tablist" aria-label={t('filterSales')}>
        {tabs.map((tab) => <button key={tab.value} className={filter === tab.value ? 'active' : ''} onClick={() => setFilter(tab.value)} role="tab" aria-selected={filter === tab.value}>{tab.label}<span>{tab.value === 'all' ? sales.length : sales.filter((sale) => sale.status === tab.value).length}</span></button>)}
      </div>
      <div className="sales-table-scroll"><table className="data-table sales-data-table"><thead><tr><th>{t('invoice')}</th><th>{t('customer')}</th><th>{t('date')}</th><th>{t('payment')}</th><th className="align-end">{t('amount')}</th><th>{t('status')}</th></tr></thead><tbody>
        {filtered.map((sale) => <tr key={sale.invoice}>
          <td><span className="sales-invoice-cell"><span className={`sales-invoice-icon ${sale.status}`}><FileText size={16}/></span><b>{sale.invoice}</b></span></td>
          <td><div className="sales-customer-cell"><b>{sale.customer}</b><small>{t(sale.type as MessageKey)}</small></div></td>
          <td className="sales-date-cell">{sale.date}</td>
          <td><span className="sales-payment-cell">{sale.method === 'cash' ? <ArrowDownLeft size={15}/> : <ArrowUpRight size={15}/>} {t(sale.method)}</span></td>
          <td className="align-end sales-amount-cell">{formatAfn(sale.total)}</td>
          <td><span className={`status-pill status-${sale.status}`}><i/>{t(sale.status)}</span></td>
        </tr>)}
      </tbody></table>
        {filtered.length === 0 && <div className="sales-empty"><Search size={22}/><b>{t('noMatchingRecords')}</b><span>{t('adjustSaleSearch')}</span></div>}
      </div>
      <div className="sales-list-footer"><span>{t('showing')} <b>{filtered.length}</b> {t('of')} <b>{sales.length}</b> {t('invoicesLabel')}</span><span className="sales-preview-tag"><i/>{t('previewRowsOnly')}</span></div>
    </motion.section>
  </div>;
}
