import { Schema, model, models } from 'mongoose';

const categorySchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000 },
  imageUrl: { type: String, maxlength: 2048 },
  isActive: { type: Boolean, default: true },
  deletedAt: Date,
}, { timestamps: true, versionKey: false });
categorySchema.index({ businessId: 1, parentId: 1, name: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
categorySchema.index({ businessId: 1, name: 'text' });
export const Category = models.Category ?? model('Category', categorySchema);

const brandSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });
brandSchema.index({ businessId: 1, name: 1 }, { unique: true });
export const Brand = models.Brand ?? model('Brand', brandSchema);

const unitSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  symbol: { type: String, required: true, trim: true, maxlength: 16 },
  baseUnitId: { type: Schema.Types.ObjectId, ref: 'Unit', default: null },
  conversionFactor: { type: Schema.Types.Decimal128, default: '1' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });
unitSchema.index({ businessId: 1, name: 1 }, { unique: true });
export const Unit = models.Unit ?? model('Unit', unitSchema);

const barcodeSchema = new Schema({
  value: { type: String, required: true, trim: true, maxlength: 128 },
  type: { type: String, enum: ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'CODE128', 'CODE39', 'OTHER'], default: 'OTHER' },
  isPrimary: { type: Boolean, default: false },
  generated: { type: Boolean, default: false },
}, { _id: false });

const productSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  name: { type: String, required: true, trim: true, maxlength: 200 },
  sku: { type: String, required: true, uppercase: true, trim: true, maxlength: 80 },
  productCode: { type: String, uppercase: true, trim: true, maxlength: 80 },
  barcodes: { type: [barcodeSchema], default: [] },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
  subcategoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
  brandId: { type: Schema.Types.ObjectId, ref: 'Brand' },
  description: { type: String, trim: true, maxlength: 5000 },
  images: [{ url: { type: String, required: true }, publicId: String, alt: String }],
  unitId: { type: Schema.Types.ObjectId, ref: 'Unit', required: true },
  purchasePrice: { type: Schema.Types.Decimal128, required: true, min: 0 },
  wholesalePrice: { type: Schema.Types.Decimal128, required: true, min: 0 },
  retailPrice: { type: Schema.Types.Decimal128, min: 0 },
  minStockLevel: { type: Schema.Types.Decimal128, default: '0', min: 0 },
  maxStockLevel: { type: Schema.Types.Decimal128, min: 0 },
  supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier' },
  expiryTracking: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  deletedAt: Date,
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, versionKey: false });
productSchema.index({ businessId: 1, sku: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
productSchema.index({ businessId: 1, productCode: 1 }, { unique: true, sparse: true, partialFilterExpression: { deletedAt: null } });
productSchema.index({ businessId: 1, 'barcodes.value': 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
productSchema.index({ businessId: 1, categoryId: 1, status: 1, name: 1 });
productSchema.index({ businessId: 1, name: 'text', description: 'text' });
export const Product = models.Product ?? model('Product', productSchema);
