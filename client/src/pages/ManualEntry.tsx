import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownToLine, ArrowLeftRight, ArrowRight, Banknote, Boxes, ClipboardList, PackagePlus, ReceiptText, Search, ShoppingCart, Truck, Users, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../App';

const workflows = [
  { title: 'entrySale', description: 'entrySaleHelp', path: '/pos', icon: ShoppingCart, tone: 'green', primary: true },
  { title: 'entryProduct', description: 'entryProductHelp', path: '/products', icon: PackagePlus, tone: 'blue' },
  { title: 'entryPurchase', description: 'entryPurchaseHelp', path: '/purchases', icon: Truck, tone: 'amber' },
  { title: 'entryStock', description: 'entryStockHelp', path: '/inventory', icon: Boxes, tone: 'violet' },
  { title: 'entryExpense', description: 'entryExpenseHelp', path: '/finance', icon: Banknote, tone: 'rose' },
  { title: 'entryIncome', description: 'entryIncomeHelp', path: '/finance', icon: WalletCards, tone: 'teal' },
  { title: 'entryCustomer', description: 'entryCustomerHelp', path: '/customers', icon: Users, tone: 'blue' },
  { title: 'entrySupplier', description: 'entrySupplierHelp', path: '/suppliers', icon: ClipboardList, tone: 'amber' },
];

export function ManualEntry() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const visibleWorkflows = useMemo(() => workflows.filter((item) => `${t(item.title as never)} ${t(item.description as never)}`.toLowerCase().includes(query.trim().toLowerCase())), [query, t]);

  return <div className="manual-entry-page">
    <div className="page-heading module-heading">
      <div><div className="eyebrow"><span className="eyebrow-dot" />{t('manualEntry')}</div><h1>{t('manualEntryTitle')}</h1><p>{t('manualEntrySubtitle')}</p></div>
      <div className="module-heading-mark"><ArrowLeftRight size={22} strokeWidth={1.8} /></div>
    </div>

    <motion.section className="manual-entry-hero" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }}>
      <div className="manual-entry-hero-copy">
        <span className="manual-entry-kicker"><ReceiptText size={15} />{t('manualSale')}</span>
        <h2>{t('manualSaleTitle')}</h2>
        <p>{t('manualSaleDescription')}</p>
        <Link className="button manual-entry-cta" to="/pos"><ShoppingCart size={17} />{t('startManualSale')}<ArrowRight size={16} /></Link>
      </div>
      <div className="manual-entry-hero-art" aria-hidden="true"><div className="entry-art-ring entry-art-ring-one"/><div className="entry-art-ring entry-art-ring-two"/><ShoppingCart size={60} strokeWidth={1.25}/><span>AFN</span></div>
    </motion.section>

    <div className="manual-entry-section-heading"><div><h2>{t('chooseEntry')}</h2><p>{t('chooseEntryHelp')}</p></div><label className="table-search manual-entry-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')}/></label><span className="manual-entry-no-scanner"><span/> {t('noScannerNeeded')}</span></div>
    <motion.div className="manual-entry-grid" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: .045 } } }}>
      {visibleWorkflows.map(({ title, description, path, icon: Icon, tone }) => <motion.div key={title} variants={{ hidden: { opacity: 0, y: 9 }, show: { opacity: 1, y: 0 } }} transition={{ duration: .22 }}>
        <Link to={path} className="manual-entry-card">
          <span className={`manual-entry-icon tone-${tone}`}><Icon size={20} strokeWidth={1.9}/></span>
          <span className="manual-entry-card-copy"><b>{t(title as never)}</b><small>{t(description as never)}</small></span>
          <ArrowRight className="manual-entry-arrow" size={17}/>
        </Link>
      </motion.div>)}
      {visibleWorkflows.length === 0 && <div className="table-empty">{t('noResults')}</div>}
    </motion.div>

    <section className="manual-entry-guide panel">
      <span className="manual-entry-guide-icon"><ArrowDownToLine size={19}/></span>
      <div><b>{t('manualEntryNoteTitle')}</b><p>{t('manualEntryNote')}</p></div>
    </section>
  </div>;
}
