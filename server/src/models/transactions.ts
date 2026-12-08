import { Schema, model, models } from 'mongoose';

const lineSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  skuSnapshot: { type: String, required: true },
  nameSnapshot: { type: String, required: true },
  unitId: { type: Schema.Types.ObjectId, ref: 'Unit', required: true },
  quantity: { type: Schema.Types.Decimal128, required: true, min: 0.000001 },
  unitPrice: { type: Schema.Types.Decimal128, required: true, min: 0 },
  discountAmount: { type: Schema.Types.Decimal128, default: '0', min: 0 },
  taxRate: { type: Schema.Types.Decimal128, default: '0', min: 0 },
  taxAmount: { type: Schema.Types.Decimal128, default: '0', min: 0 },
  lineTotal: { type: Schema.Types.Decimal128, required: true, min: 0 },
}, { _id: false });

const commonTransaction = {
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  invoiceNumber: { type: String, required: true, trim: true, maxlength: 64 },
  lines: { type: [lineSchema], required: true, validate: [(lines: unknown[]) => lines.length > 0, 'At least one line is required'] },
  subtotal: { type: Schema.Types.Decimal128, required: true, min: 0 },
  discountTotal: { type: Schema.Types.Decimal128, required: true, default: '0', min: 0 },
  taxTotal: { type: Schema.Types.Decimal128, required: true, default: '0', min: 0 },
  grandTotal: { type: Schema.Types.Decimal128, required: true, min: 0 },
  paidTotal: { type: Schema.Types.Decimal128, required: true, default: '0', min: 0 },
  balanceDue: { type: Schema.Types.Decimal128, required: true, min: 0 },
  currency: { type: String, required: true, default: 'AFN', uppercase: true },
  status: { type: String, enum: ['draft', 'pending', 'completed', 'cancelled', 'returned'], default: 'draft' },
  notes: { type: String, trim: true, maxlength: 2000 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  completedAt: Date,
};

const saleSchema = new Schema({
  ...commonTransaction,
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
  terminalId: { type: Schema.Types.ObjectId, ref: 'PosTerminal' },
  idempotencyKey: { type: String, required: true, maxlength: 128 },
  paymentStatus: { type: String, enum: ['unpaid', 'partial', 'paid', 'refunded'], default: 'unpaid' },
}, { timestamps: true, versionKey: false });
saleSchema.index({ businessId: 1, invoiceNumber: 1 }, { unique: true });
saleSchema.index({ businessId: 1, createdAt: -1 });
saleSchema.index({ businessId: 1, customerId: 1, createdAt: -1 });
saleSchema.index({ businessId: 1, idempotencyKey: 1 }, { unique: true });
saleSchema.index({ businessId: 1, status: 1, createdAt: -1 });
export const Sale = models.Sale ?? model('Sale', saleSchema);

const purchaseSchema = new Schema({
  ...commonTransaction,
  supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
  receivedAt: Date,
  paymentStatus: { type: String, enum: ['unpaid', 'partial', 'paid', 'refunded'], default: 'unpaid' },
}, { timestamps: true, versionKey: false });
purchaseSchema.index({ businessId: 1, invoiceNumber: 1 }, { unique: true });
purchaseSchema.index({ businessId: 1, createdAt: -1 });
purchaseSchema.index({ businessId: 1, supplierId: 1, createdAt: -1 });
export const Purchase = models.Purchase ?? model('Purchase', purchaseSchema);

const paymentSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  partyType: { type: String, enum: ['customer', 'supplier', 'other'], required: true },
  partyId: { type: Schema.Types.ObjectId },
  saleId: { type: Schema.Types.ObjectId, ref: 'Sale' },
  purchaseId: { type: Schema.Types.ObjectId, ref: 'Purchase' },
  direction: { type: String, enum: ['in', 'out'], required: true },
  amount: { type: Schema.Types.Decimal128, required: true, min: 0.01 },
  currency: { type: String, required: true, default: 'AFN' },
  method: { type: String, enum: ['cash', 'bank_transfer', 'card', 'mobile_money', 'other'], required: true },
  reference: { type: String, trim: true, maxlength: 120 },
  status: { type: String, enum: ['completed', 'reversed'], default: 'completed' },
  idempotencyKey: { type: String, required: true, maxlength: 128 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, versionKey: false });
paymentSchema.index({ businessId: 1, idempotencyKey: 1 }, { unique: true });
paymentSchema.index({ businessId: 1, createdAt: -1 });
paymentSchema.index({ businessId: 1, partyType: 1, partyId: 1, createdAt: -1 });
paymentSchema.index({ businessId: 1, saleId: 1 });
paymentSchema.index({ businessId: 1, purchaseId: 1 });
export const Payment = models.Payment ?? model('Payment', paymentSchema);

const expenseSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  amount: { type: Schema.Types.Decimal128, required: true, min: 0.01 },
  currency: { type: String, required: true, default: 'AFN' },
  paymentMethod: { type: String, enum: ['cash', 'bank_transfer', 'card', 'mobile_money', 'other'], required: true },
  occurredAt: { type: Date, required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  deletedAt: Date,
}, { timestamps: true, versionKey: false });
expenseSchema.index({ businessId: 1, occurredAt: -1 });
expenseSchema.index({ businessId: 1, category: 1, occurredAt: -1 });
export const Expense = models.Expense ?? model('Expense', expenseSchema);
