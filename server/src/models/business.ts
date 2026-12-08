import { Schema, model, models, type InferSchemaType } from 'mongoose';

const businessSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  currency: { type: String, default: 'AFN', uppercase: true, minlength: 3, maxlength: 3 },
  timezone: { type: String, default: 'Asia/Kabul' },
  defaultLocale: { type: String, enum: ['en', 'ps'], default: 'ps' },
  taxSettings: { enabled: { type: Boolean, default: false }, defaultRate: { type: Schema.Types.Decimal128, default: '0' }, pricesIncludeTax: { type: Boolean, default: false } },
  invoicePrefix: { type: String, default: 'INV' },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
}, { timestamps: true, versionKey: false });

export type BusinessDocument = InferSchemaType<typeof businessSchema>;
export const Business = models.Business ?? model('Business', businessSchema);

const branchSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  code: { type: String, required: true, uppercase: true, trim: true, maxlength: 20 },
  address: { type: String, trim: true, maxlength: 500 },
  phone: { type: String, trim: true, maxlength: 40 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });
branchSchema.index({ businessId: 1, code: 1 }, { unique: true });
export const Branch = models.Branch ?? model('Branch', branchSchema);
