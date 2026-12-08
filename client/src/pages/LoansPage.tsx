import { useMemo, useState } from 'react';
import { ArrowLeft, HandCoins, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../App';

type Loan = { id: string; customer: string; date: string; amount: number; paid: number; dueDate: string };
const previewLoans: Loan[] = [
  { id: 'LN-0001', customer: 'Kabul Grocers', date: 'Dec 01, 2026', amount: 12500, paid: 5000, dueDate: 'Dec 15, 2026' },
  { id: 'LN-0002', customer: 'Balkh Market', date: 'Dec 02, 2026', amount: 8400, paid: 0, dueDate: 'Dec 20, 2026' },
];
const afn = (n: number) => `AFN ${n.toLocaleString('en-US')}`;

export function LoansPage() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const loans = useMemo(() => previewLoans.filter((loan) => `${loan.id} ${loan.customer}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const outstanding = previewLoans.reduce((sum, loan) => sum + loan.amount - loan.paid, 0);
  return <main className="module-page">
    <header className="module-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/>Loans</div><h1>Customer loans</h1><p>View and manage every customer balance from one table.</p></div><Link className="button button-secondary" to="/"><ArrowLeft size={16}/>Back to dashboard</Link></header>
    <section className="product-summary-grid"><article className="product-summary-card"><span className="summary-icon summary-icon-amber"><HandCoins size={18}/></span><div><small>Open loans</small><strong>{previewLoans.length}</strong></div></article><article className="product-summary-card"><span className="summary-icon summary-icon-green"><HandCoins size={18}/></span><div><small>Total outstanding</small><strong>{afn(outstanding)}</strong></div></article></section>
    <section className="panel product-table-panel"><div className="table-toolbar"><div className="table-toolbar-title"><div><h2>All loans</h2><span>{loans.length} records · preview data</span></div></div><div className="table-toolbar-actions"><label className="table-search"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customer or loan number"/></label><button className="button button-primary" onClick={() => window.alert('Loan entry will be enabled when backend APIs are connected.')}><Plus size={16}/>Add loan</button></div></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>Loan</th><th>Customer</th><th>Date</th><th>Due date</th><th>Loan amount</th><th>Paid</th><th>Remaining</th><th>Manage</th></tr></thead><tbody>{loans.map((loan) => <tr key={loan.id}><td><b>{loan.id}</b></td><td>{loan.customer}</td><td>{loan.date}</td><td>{loan.dueDate}</td><td>{afn(loan.amount)}</td><td>{afn(loan.paid)}</td><td className="amount-cell">{afn(loan.amount - loan.paid)}</td><td><button className="button button-secondary" onClick={() => window.alert('Loan adjustments and payment collection will be connected to the backend.')}>Adjust / receive payment</button></td></tr>)}</tbody></table></div>
      <div className="table-pagination"><span>{t('manualEntryNote')}</span></div>
    </section>
  </main>;
}
