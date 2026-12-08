import { Schema, model, models } from 'mongoose';

const partyFields = {
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  businessName: { type: String, trim: true, maxlength: 180 },
  phone: { type: String, trim: true, maxlength: 40 },
  email: { type: String, lowercase: true, trim: true, maxlength: 254 },
  address: { type: String, trim: true, maxlength: 500 },
  taxId: { type: String, trim: true, maxlength: 100 },
  creditLimit: { type: Schema.Types.Decimal128, default: '0', min: 0 },
  notes: { type: String, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  deletedAt: Date,
};

const customerSchema = new Schema({
  ...partyFields,
  customerType: { type: String, enum: ['retail', 'wholesale', 'distributor', 'other'], default: 'wholesale' },
}, { timestamps: true, versionKey: false });
customerSchema.index({ businessId: 1, name: 1, phone: 1 });
customerSchema.index({ businessId: 1, email: 1 }, { partialFilterExpression: { email: { $type: 'string' }, deletedAt: null } });
export const Customer = models.Customer ?? model('Customer', customerSchema);

const supplierSchema = new Schema({
  ...partyFields,
  paymentTermsDays: { type: Number, min: 0, max: 365, default: 0 },
}, { timestamps: true, versionKey: false });
supplierSchema.index({ businessId: 1, name: 1, phone: 1 });
supplierSchema.index({ businessId: 1, email: 1 }, { partialFilterExpression: { email: { $type: 'string' }, deletedAt: null } });
export const Supplier = models.Supplier ?? model('Supplier', supplierSchema);
