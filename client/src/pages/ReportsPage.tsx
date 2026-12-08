import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarDays, ChartNoAxesCombined, Download, Search } from 'lucide-react';
import { useLanguage } from '../App';
import { salesTrend } from '../data/preview';

const periods = ['Hourly', 'Daily', 'Weekly', 'Monthly', 'Yearly', '2 years', '3 years', 'Custom range'] as const;
const reportTypes = ['Sales', 'Purchases', 'Revenue', 'Profit & loss', 'Inventory', 'Customer balances', 'Supplier balances', 'Payments', 'Expenses'];
const fmt = (v: number) => `AFN ${v.toLocaleString('en-US')}`;

export function ReportsPage() {
  const { t } = useLanguage();
  const [period, setPeriod] = useState<(typeof periods)[number]>('Monthly');
  const [type, setType] = useState('Sales');
  const [query, setQuery] = useState('');
  const [groupBy, setGroupBy] = useState('Day');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const dateError = period === 'Custom range' && (!fromDate || !toDate) ? 'Choose both a start and end date.' : fromDate && toDate && fromDate > toDate ? 'Start date must be on or before end date.' : '';
  const printReport = () => { if (dateError) return; window.print(); };
  const data = useMemo(() => salesTrend.filter((row) => row.day.toLowerCase().includes(query.toLowerCase())), [query]);
  return <main className="reports-page">
    <header className="page-heading module-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/>{t('dataPreview')}</div><h1>{t('reports')}</h1><p>Build detailed business reports across flexible time ranges.</p></div><button className="button button-secondary" onClick={printReport} disabled={Boolean(dateError)}><Download size={16}/>Print / export</button></header>
    <section className="reports-filter-panel panel">
      <div className="reports-filter-top"><div className="reports-type-tabs">{reportTypes.map((item) => <button key={item} className={`reports-type-tab ${type === item ? 'active' : ''}`} onClick={() => setType(item)}>{item}</button>)}</div></div>
      <div className="reports-filter-bottom"><div className="reports-periods">{periods.map((item) => <button key={item} className={`reports-period ${period === item ? 'active' : ''}`} onClick={() => setPeriod(item)}>{item}</button>)}</div>
        <div className="reports-date-controls"><label><CalendarDays size={15}/><span>From</span><input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="Start date" aria-invalid={Boolean(dateError)}/></label><label><CalendarDays size={15}/><span>To</span><input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} aria-label="End date" aria-invalid={Boolean(dateError)}/></label><label className="reports-group"><span>Group by</span><select value={groupBy} onChange={(e) => setGroupBy(e.target.value)}><option>Hour</option><option>Day</option><option>Week</option><option>Month</option><option>Year</option></select></label></div>
      </div>
      {dateError && <p className="reports-validation" role="alert">{dateError}</p>}
    </section>
    <div className="reports-summary-grid"><article className="reports-summary-card"><span>Gross sales</span><b>{fmt(182400)}</b><small>Selected period · preview</small></article><article className="reports-summary-card"><span>Transactions</span><b>248</b><small>Invoices in range</small></article><article className="reports-summary-card"><span>Average sale</span><b>{fmt(735)}</b><small>Per transaction</small></article><article className="reports-summary-card"><span>Outstanding</span><b>{fmt(24800)}</b><small>Unpaid balances</small></article></div>
    <section className="panel reports-chart-panel"><header className="reports-panel-heading"><div><span className="reports-chart-icon"><ChartNoAxesCombined size={18}/></span><div><h2>{type} trend</h2><p>{period} view · grouped by {groupBy.toLowerCase()}</p></div></div><label className="table-search"><Search size={15}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search chart periods"/></label></header>
      <div className="reports-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 16, right: 18, left: 0, bottom: 0 }}><defs><linearGradient id="reportFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#078b56" stopOpacity={.22}/><stop offset="100%" stopColor="#078b56" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e8eee9"/><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(Number(v)/1000)}k`}/><Tooltip formatter={(v) => fmt(Number(v))}/><Area type="monotone" dataKey="sales" stroke="#078b56" strokeWidth={3} fill="url(#reportFill)"/></AreaChart></ResponsiveContainer></div>
      <footer className="reports-legend"><span><i/>Sales</span><span><i className="purchase"/>Purchases</span><small>Report values are preview data until connected to the reporting API.</small></footer>
    </section>
    <section className="panel reports-detail-panel"><header className="reports-panel-heading"><div><div><h2>Detailed breakdown</h2><p>{type} by {groupBy.toLowerCase()}</p></div></div><button className="button button-secondary" onClick={printReport} disabled={Boolean(dateError)}><Download size={15}/>Export report</button></header><div className="table-scroll"><table className="data-table"><thead><tr><th>Period</th><th className="align-end">Sales</th><th className="align-end">Purchases</th><th className="align-end">Net</th><th className="align-end">Change</th></tr></thead><tbody>{data.map((row) => <tr key={row.day}><td><b>{row.day}</b></td><td className="align-end">{fmt(row.sales)}</td><td className="align-end">{fmt(row.purchases)}</td><td className="align-end">{fmt(row.sales-row.purchases)}</td><td className="align-end">—</td></tr>)}</tbody></table></div></section>
  </main>;
}
