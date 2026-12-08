import { useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, CirclePlus, Download, ShoppingCart, TrendingUp, Wallet, AlertTriangle, MoreHorizontal, Search } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLanguage } from '../App';
import { products, salesTrend, transactions } from '../data/preview';

const formatAfn = (value: number) => `؋ ${value.toLocaleString('en-US')}`;

const statConfig = [
  { key: 'totalRevenue', value: 2486000, change: '+12.8%', direction: 'up', icon: Wallet, tone: 'green', detail: 'vsLastMonth' },
  { key: 'totalSales', value: 384, change: '+8.2%', direction: 'up', icon: ShoppingCart, tone: 'blue', detail: 'vsLastMonth' },
  { key: 'inventoryValue', value: 6845000, change: '+4.6%', direction: 'up', icon: Boxes, tone: 'purple', detail: 'vsLastMonth' },
  { key: 'lowStock', value: 8, change: '3 need attention', direction: 'down', icon: AlertTriangle, tone: 'amber', detail: 'lowStockLabel' },
] as const;

export function Dashboard() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [transactionQuery, setTransactionQuery] = useState('');
  const filteredTransactions = useMemo(() => transactions.filter((transaction) => `${transaction.id} ${transaction.name} ${transaction.status}`.toLowerCase().includes(transactionQuery.trim().toLowerCase())), [transactionQuery]);
  const [topProductQuery, setTopProductQuery] = useState('');
  const [lowStockQuery, setLowStockQuery] = useState('');
  const topProducts = useMemo(() => products.slice(0, 4).filter((product) => `${product.name} ${product.sku}`.toLowerCase().includes(topProductQuery.trim().toLowerCase())), [topProductQuery]);
  const lowStockProducts = useMemo(() => products.filter((product) => product.stock < 50 && `${product.name} ${product.sku}`.toLowerCase().includes(lowStockQuery.trim().toLowerCase())).slice(0, 3), [lowStockQuery]);

  return (
    <div className="dashboard-page">
      <div className="page-heading dashboard-heading">
        <div><div className="eyebrow"><span className="eyebrow-dot" />{t('today')} · {t('kabulAfghanistan')}</div><h1>{t('welcome')}</h1><p>{t('subtitle')}</p></div>
        <div className="heading-actions"><button className="button button-secondary"><Download size={16} />{t('viewReport')}</button><button className="button button-primary" onClick={() => navigate('/pos')}><CirclePlus size={17} />{t('newSale')}</button></div>
      </div>

      <div className="stat-grid">
        {statConfig.map(({ key, value, change, direction, icon: Icon, tone, detail }) => (
          <article className="stat-card" key={key}>
            <div className="stat-card-top"><span className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={2} /></span><button className="more-button" aria-label="More options"><MoreHorizontal size={18} /></button></div>
            <div className="stat-label">{t(key)}</div>
            <div className="stat-value">{key === 'totalSales' || key === 'lowStock' ? value.toLocaleString() : formatAfn(value)}</div>
            <div className="stat-foot"><span className={`stat-change ${direction}`} >{direction === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{direction === 'down' ? t('attentionCount') : change}</span><span>{direction === 'down' ? '' : t(detail)}</span></div>
            <div className={`stat-sparkline ${tone}`}><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
          </article>
        ))}
      </div>

      <div className="dashboard-main-grid">
        <section className="panel revenue-panel">
          <div className="panel-heading"><div><h2>{t('revenueTrend')}</h2><p>{t('salesLabel')} &amp; {t('purchasesLabel')}</p></div><div className="panel-actions"><button className="period-button active">{t('thisWeek')}</button><button className="more-button" aria-label="More chart options"><MoreHorizontal size={19} /></button></div></div>
          <div className="chart-legend"><span className="legend-item"><i className="legend-dot sales-dot" />{t('salesLabel')}</span><span className="legend-item"><i className="legend-dot purchase-dot" />{t('purchasesLabel')}</span></div>
          <div className="revenue-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={salesTrend} margin={{ top: 10, right: 4, left: -18, bottom: 0 }}>
            <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0e9f6e" stopOpacity={0.16} /><stop offset="95%" stopColor="#0e9f6e" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--line-soft)" />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
            <Tooltip formatter={(value) => formatAfn(Number(value))} contentStyle={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 12, boxShadow: '0 12px 30px #14291c18', fontSize: 12 }} />
            <Area type="monotone" dataKey="sales" name={t('salesLabel')} stroke="#0e9f6e" strokeWidth={2.5} fill="url(#salesFill)" activeDot={{ r: 5, fill: '#0e9f6e', stroke: '#fff', strokeWidth: 2 }} />
            <Area type="monotone" dataKey="purchases" name={t('purchasesLabel')} stroke="#aab9af" strokeWidth={2} strokeDasharray="5 5" fill="transparent" activeDot={{ r: 4, fill: '#aab9af', stroke: '#fff', strokeWidth: 2 }} />
          </AreaChart></ResponsiveContainer></div>
          <div className="chart-summary"><div><small>{t('revenue')}</small><strong>؋ 201,400</strong></div><span className="summary-divider" /><div><small>{t('grossProfit')}</small><strong>؋ 62,280</strong></div><span className="summary-spacer" /><span className="summary-trend"><TrendingUp size={15} /> 12.8%</span></div>
        </section>

        <section className="panel inventory-panel">
          <div className="panel-heading"><div><h2>{t('topProducts')}</h2><p>{t('bySalesVolume')} · {t('thisWeek')}</p></div><label className="table-search dashboard-table-search"><Search size={15}/><input value={topProductQuery} onChange={(event) => setTopProductQuery(event.target.value)} placeholder={t('searchProducts')}/></label><button className="more-button" aria-label="More product options"><MoreHorizontal size={19} /></button></div>
          <div className="top-product-list">
            {topProducts.map((product, index) => <div className="top-product-row" key={product.id}><span className={`rank-badge rank-${index + 1}`}>{String(index + 1).padStart(2, '0')}</span><span className={`mini-product ${product.tone}`}>{product.icon}</span><div className="top-product-copy"><b>{product.name}</b><small>{product.stock + (index * 8)} {t('items')} {t('sold')}</small></div><div className="product-volume"><strong>{formatAfn(product.price * (124 - index * 19))}</strong><span className="volume-track"><i style={{ width: `${92 - index * 16}%` }} /></span></div></div>)}
            {topProducts.length === 0 && <div className="table-empty">{t('noResults')}</div>}
          </div>
          <button className="panel-link" onClick={() => navigate('/products')}>{t('viewAll')} <ArrowRight size={15} /></button>
        </section>
      </div>

      <div className="dashboard-bottom-grid">
        <section className="panel transactions-panel">
          <div className="panel-heading"><div><h2>{t('recentTransactions')}</h2><p>{t('latestActivity')}</p></div><label className="table-search dashboard-table-search"><Search size={15}/><input value={transactionQuery} onChange={(event) => setTransactionQuery(event.target.value)} placeholder={t('search')}/></label><button className="text-button" onClick={() => navigate('/sales')}>{t('viewAll')} <ArrowRight size={15} /></button></div>
          <div className="table-scroll"><table className="data-table"><thead><tr><th>{t('invoice')}</th><th>{t('customer')}</th><th>{t('date')}</th><th>{t('amount')}</th><th>{t('status')}</th><th /></tr></thead><tbody>
            {filteredTransactions.map((transaction) => <tr key={transaction.id}><td><span className="invoice-code">{transaction.id}</span></td><td><div className="customer-cell"><span className={`avatar avatar-${transaction.color}`}>{transaction.initials}</span><span>{transaction.name}</span></div></td><td className="muted-cell">{transaction.date}</td><td className="amount-cell">{formatAfn(transaction.amount)}</td><td><span className={`status-pill status-${transaction.status.toLowerCase()}`}><i />{transaction.status === 'Paid' ? t('paid') : transaction.status === 'Pending' ? t('pending') : t('partial')}</span></td><td><button className="row-more" aria-label={`Open ${transaction.id}`}><MoreHorizontal size={17} /></button></td></tr>)}
          </tbody></table></div>
        </section>

        <section className="panel stock-panel">
          <div className="panel-heading"><div><h2>{t('lowStock')}</h2><p>{t('belowReorder')}</p></div><label className="table-search dashboard-table-search"><Search size={15}/><input value={lowStockQuery} onChange={(event) => setLowStockQuery(event.target.value)} placeholder={t('searchProducts')}/></label><button className="more-button" aria-label="More stock options"><MoreHorizontal size={19} /></button></div>
          <div className="stock-list">
            {lowStockProducts.map((product) => <div className="stock-row" key={product.id}><span className={`mini-product ${product.tone}`}>{product.icon}</span><div className="stock-copy"><b>{product.name}</b><small>{product.sku}</small></div><span className={`stock-count ${product.stock < 12 ? 'critical' : ''}`}>{product.stock} <small>{t('left')}</small></span></div>)}
            {lowStockProducts.length === 0 && <div className="table-empty">{t('noResults')}</div>}
          </div>
          <button className="panel-link" onClick={() => navigate('/inventory')}>{t('manageStock')} <ArrowRight size={15} /></button>
        </section>
      </div>
      <div className="preview-note"><span className="preview-dot" />{t('dashboardPreview')}</div>
    </div>
  );
}
