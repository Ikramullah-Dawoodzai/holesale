import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, Minus, Plus, Printer, QrCode, ScanLine, Search, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../App';
import { products, type Product } from '../data/preview';
import type { MessageKey } from '../i18n';

type CartLine = { product: Product; quantity: number };
type DisplayState = { lines: { name: string; quantity: number; price: number; icon: string; tone: string }[]; subtotal: number; discount: number; tax: number; total: number; updatedAt: number };

type BillDocumentProps = {
  cart: CartLine[]; customer: string; total: number;
  billDate: string; paymentMethod: 'cash' | 'bank' | 'card'; editable: boolean; t: (key: MessageKey) => string;
  onCustomerChange?: (value: string) => void; onPaymentChange?: (value: 'cash' | 'bank' | 'card') => void;
  onQuantityChange?: (id: string, delta: number) => void; onRemove?: (id: string) => void;
};

function BillDocument({ cart, customer, total, billDate, paymentMethod, editable, t, onCustomerChange, onPaymentChange, onQuantityChange, onRemove }: BillDocumentProps) {
  return <section className={`bill-document ${editable ? 'is-editable' : ''}`}>
    <header className="bill-document-brand"><div><b>Dawoodzai</b><small>{t('wholesale')} · Afghanistan</small></div><div className="bill-document-title"><h2>{t('cashReceipt')}</h2><b>{t('date')}: {billDate}</b></div></header>
    <label className="bill-document-customer"><span>{t('customer')}:</span>{editable ? <input value={customer} onChange={(event) => onCustomerChange?.(event.target.value)} placeholder={t('customerOptional')}/> : <b>{customer || t('customerOptional')}</b>}</label>
    <div className="bill-document-table">
      <div className="bill-document-head"><span>{t('quantityShort')}</span><span>Description of goods</span><span>Rate</span><span>{t('amount')}</span></div>
      {cart.length === 0 ? <div className="bill-document-empty">{t('cartEmpty')}<small>{t('startScanning')}</small></div> : cart.map(({ product, quantity }) => <div className="bill-document-row" key={product.id}>
        <div className="bill-document-qty">{editable ? <><button onClick={() => onQuantityChange?.(product.id, -1)} aria-label="Decrease quantity"><Minus size={12}/></button><b>{quantity}</b><button onClick={() => onQuantityChange?.(product.id, 1)} aria-label="Increase quantity"><Plus size={12}/></button></> : <b>{quantity}</b>}</div>
        <div className="bill-document-product"><b>{product.name}</b><small>{product.sku}</small></div>
        <span className="bill-document-rate">{formatAfn(product.price)}</span>
        <span className="bill-document-amount">{formatAfn(product.price * quantity)}{editable && <button onClick={() => onRemove?.(product.id)} aria-label="Remove item"><X size={12}/></button>}</span>
      </div>)}
    </div>
    <div className="bill-document-totals"><div className="bill-document-grand"><strong>{t('grandTotal')}</strong><strong>{formatAfn(total)}</strong></div></div>
    <div className="bill-document-payment"><span>{t('payment')}</span>{editable ? <select value={paymentMethod} onChange={(event) => onPaymentChange?.(event.target.value as 'cash' | 'bank' | 'card')}><option value="cash">{t('cash')}</option><option value="bank">{t('bank')}</option><option value="card">{t('card')}</option></select> : <b>{t(paymentMethod)}</b>}</div>
    <div className="bill-document-thanks">{t('receiptThankYou')}</div>
  </section>;
}
const formatAfn = (value: number) => `AFN ${value.toLocaleString('en-US')}`;

export function POS() {
  const { t, locale } = useLanguage();
  const scanRef = useRef<HTMLInputElement>(null);
  const scannerBuffer = useRef({ value: '', startedAt: 0, lastAt: 0, lastCode: '', handledAt: 0 });
  const [search, setSearch] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customer, setCustomer] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank' | 'card'>('cash');
  const [notice, setNotice] = useState('');
  const [held, setHeld] = useState<CartLine[] | null>(null);
  const [billPreviewOpen, setBillPreviewOpen] = useState(false);

  const categories = ['All', ...new Set(products.map((product) => product.category))];
  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || [product.name, product.sku, product.barcode].some((value) => value.toLowerCase().includes(term));
    return matchesCategory && matchesSearch;
  }), [category, search]);

  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const tax = 0;
  const total = subtotal;
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const billDate = new Intl.DateTimeFormat(locale === 'fa' ? 'fa-AF' : locale === 'ps' ? 'ps-AF' : 'en-AF', { dateStyle: 'medium' }).format(new Date());

  function notify(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2500);
  }

  function addProduct(product: Product) {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          notify(t('availablePreview').replace('{count}', String(product.stock)));
          return current;
        }
        return current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line);
      }
      return [...current, { product, quantity: 1 }];
    });
    setBarcode('');
    scanRef.current?.focus();
  }

  function findBarcode(code: string) {
    const normalized = code.trim().toLowerCase();
    if (!normalized) return;
    const product = products.find((item) => item.barcode.toLowerCase() === normalized || item.sku.toLowerCase() === normalized);
    if (product) addProduct(product);
    else notify(t('notFoundPreview').replace('{code}', code.trim()));
  }

  useEffect(() => {
    const handleKeyboardScanner = (event: globalThis.KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;

      const state = scannerBuffer.current;
      const now = performance.now();
      if (event.key === 'Enter') {
        const code = state.value;
        const scanDuration = now - state.startedAt;
        const lastGap = now - state.lastAt;
        state.value = '';
        if (code.length >= 6 && scanDuration <= 1200 && lastGap <= 180) {
          event.preventDefault();
          event.stopPropagation();
          if (code === state.lastCode && now - state.handledAt < 350) return;
          state.lastCode = code;
          state.handledAt = now;
          findBarcode(code);
        }
        return;
      }

      if (event.key.length !== 1) return;
      if (!state.value || now - state.lastAt > 220) {
        state.value = event.key;
        state.startedAt = now;
      } else state.value += event.key;
      state.lastAt = now;
    };
    document.addEventListener('keydown', handleKeyboardScanner, true);
    return () => document.removeEventListener('keydown', handleKeyboardScanner, true);
  }, [findBarcode]);

  function handleScanKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      findBarcode(barcode);
    }
  }

  function changeQuantity(id: string, delta: number) {
    setCart((current) => current.flatMap((line) => {
      if (line.product.id !== id) return [line];
      const quantity = line.quantity + delta;
      if (quantity <= 0) return [];
      if (quantity > line.product.stock) {
        notify(t('availablePreview').replace('{count}', String(line.product.stock)));
        return [line];
      }
      return [{ ...line, quantity }];
    }));
  }

  function publishDisplay(state: DisplayState) {
    localStorage.setItem('pos-preview-display', JSON.stringify(state));
    const channel = new BroadcastChannel('pos-preview-display');
    channel.postMessage(state);
    channel.close();
  }

  useEffect(() => {
    publishDisplay({ lines: cart.map(({ product, quantity }) => ({ name: product.name, quantity, price: product.price, icon: product.icon, tone: product.tone })), subtotal, discount: 0, tax, total, updatedAt: Date.now() });
  }, [cart, subtotal, tax, total]);

  function holdOrder() {
    if (!cart.length) return notify(t('cartEmpty'));
    setHeld(cart);
    setCart([]);
    notify(t('holdPreview'));
  }

  function resumeOrder() {
    if (!held) return;
    setCart(held);
    setHeld(null);
    notify(t('resumePreview'));
  }

  function clearOrder() {
    if (!cart.length || !window.confirm(t('clear') + ' ' + t('cart').toLowerCase() + '?')) return;
    setCart([]);
    notify(t('cartEmpty'));
  }

  return (
    <div className="pos-page">
      <div className="page-heading pos-heading">
        <div><div className="eyebrow"><span className="eyebrow-dot" />{t('posPreview')}</div><h1>{t('pos')}</h1><p>{t('backendPending')}</p></div>
        <div className="heading-actions"><span className="terminal-chip"><span className="live-dot" />{t('terminal')} 01 · {t('kabulAfghanistan')}</span><button className="button button-secondary" onClick={() => window.open('/customer-display?terminal=terminal-01', '_blank', 'noopener,noreferrer')}><QrCode size={16} />{t('openDisplay')}</button></div>
      </div>

      <div className="pos-layout">
        <section className="pos-catalog panel">
          <div className="catalog-toolbar">
            <label className="pos-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('searchProducts')} /><kbd>/</kbd></label>
            <div className="barcode-tools"><label className="barcode-search"><ScanLine size={17} /><input ref={scanRef} value={barcode} onChange={(event) => setBarcode(event.target.value)} onKeyDown={handleScanKey} placeholder={t('scanToAdd')} aria-label={t('scanToAdd')} /><span className="scanner-ready"><i /> SIM</span></label><button className="scanner-sim-button" onClick={() => findBarcode(products[0].barcode)} title={t('scannerSimulation')}><ScanLine size={15} /><span>{t('simulateScan')}</span></button></div>
          </div>
          <div className="category-strip" role="tablist" aria-label={t('categories')}>
            {categories.map((item, index) => <button key={item} role="tab" aria-selected={category === item} className={`category-tab ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{index === 0 ? <span className="category-symbol">✣</span> : <span className={`category-symbol category-${index}`}>{['◉', '◌', '◍', '◈', '◉'][index - 1]}</span>}{item === 'All' ? t('allProducts') : t(categoryKey(item))}</button>)}
          </div>
          <div className="pos-products-table">
            <div className="pos-products-heading"><div><b>{t('allProducts')}</b><small>{visibleProducts.length} {t('result')}</small></div><span>{t('category')}</span><span>{t('stock')}</span><span>{t('unitPrice')}</span><span /></div>
            <div className="pos-product-rows">
              {visibleProducts.map((product, index) => <motion.button key={product.id} className="pos-product-row" onClick={() => addProduct(product)} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, delay: index * 0.018 }} whileTap={{ scale: 0.995 }}>
                <span className="pos-row-product"><span className={`pos-row-thumb ${product.tone}`}>{product.icon}</span><span className="pos-row-copy"><b>{product.name}</b><small>{t('sku')}: {product.sku}</small></span></span>
                <span className="pos-row-category">{t(categoryKey(product.category))}</span>
                <span className={`pos-row-stock ${product.stock < 12 ? 'is-low' : ''}`}><i/>{product.stock}<small>{product.stock < 12 ? t('reorder') : t('inStock')}</small></span>
                <span className="pos-row-price">{formatAfn(product.price)}</span>
                <span className="pos-row-add" aria-hidden="true"><Plus size={18}/></span>
              </motion.button>)}
              {visibleProducts.length === 0 && <div className="product-empty"><PackageEmpty /><b>{t('noResults')}</b><button onClick={() => { setSearch(''); setCategory('All'); }}>{t('allProducts')}</button></div>}
            </div>
          </div>
        </section>

        <aside className="pos-bill-stage panel">
          <div className="bill-stage-toolbar"><div><b>{t('cashReceipt')}</b><small>{itemCount} {t('items')} · INV-2409</small></div><button className="clear-cart-button" onClick={clearOrder} aria-label={t('clear')} title={t('clear')}><Trash2 size={15}/><span>{t('clear')}</span></button></div>
          <BillDocument cart={cart} customer={customer} total={total} billDate={billDate} paymentMethod={paymentMethod} editable t={t} onCustomerChange={setCustomer} onPaymentChange={setPaymentMethod} onQuantityChange={changeQuantity} onRemove={(id) => setCart((lines) => lines.filter((line) => line.product.id !== id))}/>
          <div className="bill-stage-actions"><button className="bill-preview-open-button" onClick={() => setBillPreviewOpen(true)} disabled={cart.length === 0}><Printer size={18}/>{t('previewAndPrint')}</button>{held && <button className="bill-resume-button" onClick={resumeOrder}>{t('resumePreview')}</button>}<button className="bill-hold-button" onClick={holdOrder}>{t('hold')}</button></div>
          <div className="bill-preview-note">{t('billDatabaseNote')}</div>
        </aside>
      </div>
      <AnimatePresence>{billPreviewOpen && <motion.div className="bill-preview-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setBillPreviewOpen(false); }}><motion.section className="bill-preview-dialog" initial={{ opacity: 0, y: 16, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}>
        <header className="bill-preview-dialog-header"><div><h2>{t('printPreviewTitle')}</h2><p>{t('printPreviewHelp')}</p></div><button className="icon-button" onClick={() => setBillPreviewOpen(false)} aria-label={t('cancel')}><X size={19}/></button></header>
        <div className="bill-preview-paper-scroll"><div className="bill-print-sheet"><BillDocument cart={cart} customer={customer} total={total} billDate={billDate} paymentMethod={paymentMethod} editable={false} t={t}/></div></div>
        <footer className="bill-preview-dialog-actions"><button className="button button-secondary" onClick={() => setBillPreviewOpen(false)}>{t('cancel')}</button><button className="bill-preview-open-button" onClick={() => window.print()}><Printer size={17}/>{t('printBill')}</button></footer>
      </motion.section></motion.div>}</AnimatePresence>
      <AnimatePresence>{notice && <motion.div className="toast-message" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><span className="toast-check"><Check size={14} /></span>{notice}</motion.div>}</AnimatePresence>
    </div>
  );
}

function PackageEmpty() { return <div className="empty-search-icon"><Search size={21} /></div>; }
function categoryKey(category: string): 'grains' | 'oils' | 'beverages' | 'household' | 'cannedGoods' {
  if (category === 'Grains') return 'grains';
  if (category === 'Oils') return 'oils';
  if (category === 'Beverages') return 'beverages';
  if (category === 'Household') return 'household';
  return 'cannedGoods';
}

