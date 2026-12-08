import { useEffect, useState } from 'react';
import { Maximize, Monitor, Wifi } from 'lucide-react';
import { useLanguage } from '../App';

type DisplayState = { lines: { name: string; quantity: number; price: number; icon: string; tone: string }[]; subtotal: number; discount: number; tax: number; total: number; updatedAt: number };
const emptyState: DisplayState = { lines: [], subtotal: 0, discount: 0, tax: 0, total: 0, updatedAt: 0 };
const formatAfn = (value: number) => `؋ ${value.toLocaleString('en-US')}`;

export function CustomerDisplay() {
  const { t } = useLanguage();
  const [state, setState] = useState<DisplayState>(() => {
    try { return JSON.parse(localStorage.getItem('pos-preview-display') ?? 'null') ?? emptyState; } catch { return emptyState; }
  });
  useEffect(() => {
    const channel = new BroadcastChannel('pos-preview-display');
    channel.onmessage = (event: MessageEvent<DisplayState>) => { setState(event.data); };
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'pos-preview-display' && event.newValue) {
        try { setState(JSON.parse(event.newValue)); } catch { /* Ignore malformed preview cache. */ }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => { channel.close(); window.removeEventListener('storage', onStorage); };
  }, []);

  async function toggleFullscreen() {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  }

  return <main className="customer-display-page">
    <header className="display-header"><div className="display-brand"><span className="display-brand-mark">✦</span><div><b>{t('appName')}</b><small>{t('kabulAfghanistan')}</small></div></div><div className="display-status"><Wifi size={15} /> {t('localPreviewSync')}<span className="display-status-dot" /></div><button className="display-fullscreen" onClick={toggleFullscreen}><Maximize size={16} /> {t('fullScreen')}</button></header>
    <div className="display-content">
      <section className="display-main">
        <div className="display-greeting"><span>AFG · WHOLESALE</span><h1>{state.lines.length ? 'Thank you for shopping with us' : t('idleWelcome')}</h1><p>{state.lines.length ? 'Please review your items before payment.' : t('idleText')}</p></div>
        {state.lines.length > 0 ? <div className="display-recent"><div className="display-section-title"><h2>{t('currentOrder')}</h2><span>{state.lines.reduce((sum, line) => sum + line.quantity, 0)} {t('items')}</span></div><div className="display-lines">{state.lines.map((line, index) => <div className="display-line" key={`${line.name}-${index}`}><span className={`display-product-icon ${line.tone}`}>{line.icon}</span><div><b>{line.name}</b><small>{formatAfn(line.price)} × {line.quantity}</small></div><strong>{formatAfn(line.price * line.quantity)}</strong></div>)}</div></div> : <div className="display-idle-art"><div className="idle-orbit orbit-one" /><div className="idle-orbit orbit-two" /><div className="idle-cube">✦</div><span className="idle-spark spark-one">✧</span><span className="idle-spark spark-two">✳</span><small>{t('neighborhoodStore')}</small></div>}
      </section>
      <aside className="display-summary"><div className="display-summary-head"><div className="display-summary-symbol">◇</div><span>{t('orderSummary').toUpperCase()}</span></div><div className="display-summary-items"><div><span>{t('subtotal')}</span><b>{formatAfn(state.subtotal)}</b></div><div><span>{t('discount')}</span><b className="display-discount">− {formatAfn(state.discount)}</b></div><div><span>{t('tax')}</span><b>{formatAfn(state.tax)}</b></div></div><div className="display-grand"><span>{t('grandTotal')}</span><strong>{formatAfn(state.total)}</strong></div><div className="display-payment-info"><div className="display-payment-icon"><Monitor size={18} /></div><div><b>{t('payAtCounter')}</b><small>{t('paymentTypes')}</small></div></div><div className="display-footer-note">{t('thankShopping')} <span>♥</span><small>{t('pricesInAfn')}</small></div></aside>
    </div>
    <footer className="display-bottom"><span><i /> {t('secureCheckout')}</span><span>{t('poweredBy')} {t('appName')}</span></footer>
  </main>;
}
