import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Barcode, ChevronDown, ChevronLeft, ChevronRight, Download, MoreHorizontal, PackagePlus, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../App';
import { products as previewProducts } from '../data/preview';

const productFormSchema = z.object({
  name: z.string().trim().min(2),
  sku: z.string().trim().min(2),
  barcode: z.string().optional(),
  category: z.string().min(1),
  wholesalePrice: z.string().regex(/^\d+(\.\d{1,2})?$/),
  stock: z.string().regex(/^\d+(\.\d+)?$/),
  minimumStock: z.string().optional(),
});
type ProductForm = z.infer<typeof productFormSchema>;

export function Products() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState('All');
  const [addOpen, setAddOpen] = useState(false);
  const [notice, setNotice] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProductForm>({
    resolver: zodResolver(productFormSchema),
    defaultValues: { name: '', sku: '', barcode: '', category: '', wholesalePrice: '', stock: '', minimumStock: '' },
  });
  const categories = ['All', ...new Set(previewProducts.map((product) => product.category))];
  const filtered = useMemo(() => previewProducts.filter((product) => {
    const term = query.trim().toLowerCase();
    return (category === 'All' || product.category === category) && (!term || [product.name, product.sku, product.barcode].some((v) => v.toLowerCase().includes(term)));
  }), [query, category]);
  const formatAfn = (value: number) => `؋ ${value.toLocaleString('en-US')}`;
  const lowCount = previewProducts.filter((product) => product.stock < 15).length;

  return (
    <div className="products-page">
      <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" />{t('dataPreview')}</div><h1>{t('productManagement')}</h1><p>{t('catalogSubtitle')}</p></div><div className="heading-actions"><button className="button button-secondary" onClick={() => setNotice(true)}><Download size={16} />{t('export')}</button><button className="button button-primary" onClick={() => { reset(); setAddOpen(true); }}><Plus size={17} />{t('addProduct')}</button></div></div>

      <div className="product-summary-grid"><div className="product-summary-card"><span className="summary-icon summary-icon-green"><PackagePlus size={18} /></span><div><small>{t('totalProducts')}</small><strong>{previewProducts.length.toLocaleString()}</strong></div><span className="summary-caption">{t('acrossCategories')}</span></div><div className="product-summary-card"><span className="summary-icon summary-icon-blue"><Barcode size={18} /></span><div><small>{t('barcodesAssigned')}</small><strong>{previewProducts.length.toLocaleString()} <i>100%</i></strong></div><span className="summary-caption">{t('readyForPos')}</span></div><div className="product-summary-card"><span className="summary-icon summary-icon-amber"><SlidersHorizontal size={18} /></span><div><small>{t('lowStock')}</small><strong>{lowCount}</strong></div><span className="summary-caption">{t('belowReorderShort')}</span></div></div>

      <section className="panel product-table-panel">
        <div className="table-toolbar"><div className="table-toolbar-title"><div><h2>{t('allProducts')}</h2><span>{filtered.length} {t('result')}</span></div></div><div className="table-toolbar-actions"><label className="table-search"><Search size={16} /><input placeholder={t('searchCatalog')} value={query} onChange={(event) => { setQuery(event.target.value); setSearchParams(event.target.value ? { q: event.target.value } : {}); }} /><kbd>/</kbd></label><label className="select-filter"><SlidersHorizontal size={15} /><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label={t('category')}>{categories.map((item) => <option key={item} value={item}>{item === 'All' ? t('allCategories') : t(categoryKey(item))}</option>)}</select><ChevronDown size={15} /></label></div></div>
        <div className="catalog-table-wrap">
          <div className="catalog-table-head"><span>{t('productName')}</span><span>{t('category')}</span><span>{t('unitPrice')}</span><span>{t('stock')}</span><span>{t('status')}</span><span aria-label={t('action')} /></div>
          <div className="catalog-product-list">
            {filtered.map((product) => <div className="catalog-product-row" key={product.id}>
              <div className="catalog-product-identity"><span className={`mini-product ${product.tone}`}>{product.icon}</span><span className="catalog-product-copy"><b>{product.name}</b><small><span>{t('sku')}: {product.sku}</span><i>·</i><span>{t('barcodeLabel')}: {product.barcode}</span></small></span></div>
              <div className="catalog-category"><span className="catalog-mobile-label">{t('category')}</span><span className="catalog-category-pill">{t(categoryKey(product.category))}</span></div>
              <div className="catalog-price"><span className="catalog-mobile-label">{t('unitPrice')}</span><b>{formatAfn(product.price)}</b><small>{t('wholesale')}</small></div>
              <div className="catalog-stock"><span className="catalog-mobile-label">{t('stock')}</span><span className={`catalog-stock-value ${product.stock < 15 ? 'is-low' : ''}`}><i/>{product.stock}</span><small>{product.stock < 15 ? t('lowStockLabel') : t('inStock')}</small></div>
              <div className="catalog-status"><span className="catalog-mobile-label">{t('status')}</span><span className={`catalog-status-pill ${product.stock < 15 ? 'is-low' : ''}`}><i/>{product.stock < 15 ? t('lowStockLabel') : t('healthy')}</span></div>
              <button className="catalog-row-action" aria-label={`${t('action')}: ${product.name}`} onClick={() => setNotice(true)}><MoreHorizontal size={19}/></button>
            </div>)}
            {filtered.length === 0 && <div className="table-empty catalog-empty"><Search size={21}/><b>{t('noResults')}</b><button onClick={() => { setQuery(''); setCategory('All'); }}>{t('clearFilters')}</button></div>}
          </div>
        </div>
        <div className="table-pagination"><span>{t('showing')} <b>{filtered.length ? 1 : 0}–{filtered.length}</b> {t('of')} <b>{filtered.length}</b> {t('result')}</span><div><button className="pagination-button" aria-label={t('previous')} disabled><ChevronLeft size={17} /></button><button className="pagination-current">1</button><button className="pagination-button" aria-label={t('next')} disabled><ChevronRight size={17} /></button></div></div>
      </section>
      <div className="preview-note"><span className="preview-dot" />{t('tablePreviewNote')}</div>

      <AnimatePresence>{addOpen && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setAddOpen(false); }}><motion.section className="product-modal" initial={{ opacity: 0, y: 15, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}>
        <div className="modal-heading"><div><span className="modal-icon"><PackagePlus size={19} /></span><h2>{t('addProduct')}</h2><p>{t('productDetails')}</p></div><button className="icon-button" onClick={() => setAddOpen(false)} aria-label={t('cancel')}><X size={18} /></button></div>
        <form onSubmit={handleSubmit(() => setNotice(true))} noValidate>
          <div className="modal-form-grid">
            <label className="form-field span-2"><span>{t('productName')}</span><input placeholder={t('exampleProduct')} {...register('name')} aria-invalid={Boolean(errors.name)} />{errors.name && <small className="field-error">{t('productNameRequired')}</small>}</label>
            <label className="form-field"><span>{t('sku')}</span><input placeholder="e.g. GRN-1024" {...register('sku')} aria-invalid={Boolean(errors.sku)} />{errors.sku && <small className="field-error">{t('skuRequired')}</small>}</label>
            <label className="form-field"><span>{t('category')}</span><select {...register('category')} aria-invalid={Boolean(errors.category)}><option value="">{t('selectCategoryOption')}</option>{categories.slice(1).map((item) => <option key={item} value={item}>{t(categoryKey(item))}</option>)}</select>{errors.category && <small className="field-error">{t('categoryRequired')}</small>}</label>
            <label className="form-field"><span>{t('unitPrice')} · AFN</span><input type="number" min="0" step="0.01" placeholder="0" {...register('wholesalePrice')} aria-invalid={Boolean(errors.wholesalePrice)} />{errors.wholesalePrice && <small className="field-error">{t('priceRequired')}</small>}</label>
            <label className="form-field"><span>{t('stock')}</span><input type="number" min="0" step="any" placeholder="0" {...register('stock')} /></label>
          </div>
          <details className="product-optional-fields"><summary>{t('optionalProductDetails')}</summary><div className="modal-form-grid"><label className="form-field"><span>{t('barcodeLabel')}</span><input placeholder={t('scanOrType')} {...register('barcode')} /></label><label className="form-field"><span>{t('minimumStock')}</span><input type="number" min="0" step="any" placeholder="0" {...register('minimumStock')} /></label></div></details>
          <div className="modal-footer"><span>{t('previewNotSaved')}</span><button type="button" className="button button-secondary" onClick={() => setAddOpen(false)}>{t('cancel')}</button><button type="submit" className="button button-primary">{t('saveProduct')}</button></div>
        </form>
      </motion.section></motion.div>}</AnimatePresence>
      <AnimatePresence>{notice && <motion.div className="toast-message" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><span className="toast-check"><Download size={14} /></span>{t('backendOnly')}</motion.div>}</AnimatePresence>
    </div>
  );
}

function categoryKey(category: string): 'grains' | 'oils' | 'beverages' | 'household' | 'cannedGoods' {
  if (category === 'Grains') return 'grains';
  if (category === 'Oils') return 'oils';
  if (category === 'Beverages') return 'beverages';
  if (category === 'Household') return 'household';
  return 'cannedGoods';
}
