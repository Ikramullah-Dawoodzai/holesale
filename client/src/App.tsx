import { createContext, lazy, Suspense, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, Boxes, Tags, ReceiptText, Truck, Users, WalletCards, ChartNoAxesCombined, Settings2, ClipboardPenLine, HandCoins } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Locale, MessageKey } from './i18n';
import { getMessage } from './i18n';
import { AppShell } from './components/AppShell';
const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })));
const POS = lazy(() => import('./pages/POS').then((module) => ({ default: module.POS })));
const Products = lazy(() => import('./pages/Products').then((module) => ({ default: module.Products })));
const CustomerDisplay = lazy(() => import('./pages/CustomerDisplay').then((module) => ({ default: module.CustomerDisplay })));
const WorkspacePage = lazy(() => import('./pages/WorkspacePage').then((module) => ({ default: module.WorkspacePage })));
const ManualEntry = lazy(() => import('./pages/ManualEntry').then((module) => ({ default: module.ManualEntry })));
const SalesPage = lazy(() => import('./pages/SalesPage').then((module) => ({ default: module.SalesPage })));
const LoansPage = lazy(() => import('./pages/LoansPage').then((module) => ({ default: module.LoansPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((module) => ({ default: module.ReportsPage })));

export const navigation = [
  { to: '/', label: 'dashboard', icon: LayoutDashboard },
  { to: '/entries', label: 'manualEntry', icon: ClipboardPenLine },
  { to: '/pos', label: 'pos', icon: ShoppingCart },
  { to: '/products', label: 'products', icon: Package },
  { to: '/inventory', label: 'inventory', icon: Boxes },
  { to: '/categories', label: 'categories', icon: Tags },
  { to: '/sales', label: 'sales', icon: ReceiptText },
  { to: '/loans', label: 'loans', icon: HandCoins },
  { to: '/purchases', label: 'purchases', icon: Truck },
  { to: '/customers', label: 'customers', icon: Users },
  { to: '/suppliers', label: 'suppliers', icon: Users },
  { to: '/finance', label: 'finance', icon: WalletCards },
  { to: '/reports', label: 'reports', icon: ChartNoAxesCombined },
  { to: '/settings', label: 'settings', icon: Settings2 },
] as const;

type LanguageValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: MessageKey) => string };
const LanguageContext = createContext<LanguageValue | null>(null);

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageContext');
  return value;
}

function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage.getItem('ui-locale');
    return saved === 'ps' || saved === 'fa' ? saved : 'en';
  });
  const setLocale = (next: Locale) => {
    setLocaleState(next);
    localStorage.setItem('ui-locale', next);
  };

  useEffect(() => {
    document.documentElement.lang = locale === 'fa' ? 'fa-AF' : locale === 'ps' ? 'ps-AF' : 'en';
    document.documentElement.dir = locale === 'en' ? 'ltr' : 'rtl';
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, t: (key: MessageKey) => getMessage(locale, key) }), [locale]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

function AnimatedRoutes() {
  const location = useLocation();
  if (location.pathname === '/customer-display') return <Suspense fallback={<div className="route-loading">Loading display…</div>}><CustomerDisplay /></Suspense>;
  return (
    <AppShell>
      <Suspense fallback={<div className="route-loading">Loading workspace…</div>}>
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} className="page-transition" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
            <Routes location={location}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/entries" element={<ManualEntry />} />
              <Route path="/pos" element={<POS />} />
              <Route path="/products" element={<Products />} />
              <Route path="/inventory" element={<WorkspacePage titleKey="inventory" icon="inventory" />} />
              <Route path="/categories" element={<WorkspacePage titleKey="categories" icon="categories" />} />
              <Route path="/sales" element={<SalesPage />} />
              <Route path="/loans" element={<LoansPage />} />
              <Route path="/purchases" element={<WorkspacePage titleKey="purchases" icon="purchases" />} />
              <Route path="/customers" element={<WorkspacePage titleKey="customers" icon="customers" />} />
              <Route path="/suppliers" element={<WorkspacePage titleKey="suppliers" icon="suppliers" />} />
              <Route path="/finance" element={<WorkspacePage titleKey="finance" icon="finance" />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<WorkspacePage titleKey="settings" icon="settings" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </Suspense>
    </AppShell>
  );
}

export default function App() {
  return <LanguageProvider><AnimatedRoutes /></LanguageProvider>;
}
