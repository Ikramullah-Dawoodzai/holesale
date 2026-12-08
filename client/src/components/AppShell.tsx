import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, ChevronDown, Globe, Leaf, Menu, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { navigation, useLanguage } from '../App';
import type { Locale, MessageKey } from '../i18n';

function pageTitle(path: string, locale: Locale, t: (key: MessageKey) => string) {
  const item = navigation.find((link) => link.to === path);
  if (item) return t(item.label as never);
  return locale === 'ps' ? 'عمومي کتنه' : locale === 'fa' ? 'نمای کلی' : 'Workspace';
}

export function AppShell({ children }: { children: ReactNode }) {
  const { locale, setLocale, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('ui-theme') === 'dark');
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('ui-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (globalSearch.trim()) navigate(`/products?q=${encodeURIComponent(globalSearch.trim())}`);
  }

  return (
    <div className="app-frame">
      <div className={`mobile-backdrop ${mobileOpen ? 'is-open' : ''}`} onClick={() => setMobileOpen(false)} />
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-panel">
          <div className="brand-lockup">
            <div className="brand-mark"><Leaf size={19} strokeWidth={2.4} /></div>
            <div className="brand-copy"><strong>{t('appName')}</strong><span>WHOLESALE · AFG</span></div>
            <button className="icon-button sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button>
          </div>
          <div className="nav-caption">{t('overview')}</div>
          <nav className="nav-list" aria-label="Main navigation">
            {navigation.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title={t(label)}>
                <Icon className="nav-icon" size={19} strokeWidth={1.9} />
                <span className="nav-label">{t(label)}</span>
                {label === 'pos' && <span className="nav-hotkey">F2</span>}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-leading">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
            <div className="breadcrumb"><span>{t('appName')}</span><i>/</i><strong>{pageTitle(location.pathname, locale, t)}</strong></div>
          </div>
          <div className="topbar-actions">
            {location.pathname !== '/' && <button className="dashboard-return" onClick={() => navigate('/')}><ArrowLeft size={16} /><span>{t('backToDashboard')}</span></button>}
            <form className="global-search" onSubmit={submitSearch}>
              <Search size={17} /><input aria-label={t('search')} value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} placeholder={t('search')} /><kbd>⌘ K</kbd>
            </form>
            <div className="topbar-divider" />
            <div className="locale-switch" aria-label={t('language')}>
              <Globe size={16} /><button className={locale === 'en' ? 'selected' : ''} onClick={() => setLocale('en')}>{t('english')}</button><span />
              <button className={locale === 'ps' ? 'selected' : ''} onClick={() => setLocale('ps')}>{t('pashto')}</button><span />
              <button className={locale === 'fa' ? 'selected' : ''} onClick={() => setLocale('fa')}>{t('dari')}</button>
            </div>
            <button className="icon-button theme-toggle" onClick={() => setDark((value) => !value)} aria-label="Toggle dark mode">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <div className="notification-wrap">
              <button className={`icon-button notification-button ${notificationsOpen ? 'pressed' : ''}`} onClick={() => setNotificationsOpen((value) => !value)} aria-label={t('notifications')}><Bell size={18} /><span className="notification-dot" /></button>
              {notificationsOpen && <div className="notification-popover"><div className="popover-heading"><b>{t('notifications')}</b><span className="unread-count">2</span></div><div className="notification-row"><span className="notification-mark amber" /><div><b>Low stock alert</b><p>Tomato Paste Case · 9 units remaining</p><small>12 min ago</small></div></div><div className="notification-row"><span className="notification-mark green" /><div><b>Payment received</b><p>؋ 18,350 from Balkh Market</p><small>1 hour ago</small></div></div><button className="popover-footer" onClick={() => { setNotificationsOpen(false); navigate('/inventory'); }}>{t('viewAll')}</button></div>}
            </div>
            <button className="topbar-user" onClick={() => navigate('/settings')}><div className="avatar avatar-green">AK</div><ChevronDown size={14} /></button>
          </div>
        </header>
        <section className="workspace-content">{children}</section>
        <div className="preview-footer"><span className="preview-dot" />{t('dataPreview')} · {t('backendPending')}</div>
      </main>
      <button className="mobile-start-sale" onClick={() => navigate('/pos')} aria-label={t('newSale')}><ShoppingBag size={20} /></button>
    </div>
  );
}
