import { Schema, model, models } from 'mongoose';

const warehouseSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  code: { type: String, required: true, uppercase: true, trim: true, maxlength: 32 },
  address: { type: String, trim: true, maxlength: 500 },
  isDefault: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });
warehouseSchema.index({ businessId: 1, code: 1 }, { unique: true });
export const Warehouse = models.Warehouse ?? model('Warehouse', warehouseSchema);

const inventoryBalanceSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  onHand: { type: Schema.Types.Decimal128, required: true, default: '0', min: 0 },
  reserved: { type: Schema.Types.Decimal128, required: true, default: '0', min: 0 },
}, { timestamps: true, versionKey: false });
inventoryBalanceSchema.index({ businessId: 1, warehouseId: 1, productId: 1 }, { unique: true });
inventoryBalanceSchema.index({ businessId: 1, productId: 1 });
export const InventoryBalance = models.InventoryBalance ?? model('InventoryBalance', inventoryBalanceSchema);

const stockMovementSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  kind: { type: String, enum: ['opening', 'purchase_receipt', 'sale', 'sale_return', 'purchase_return', 'adjustment', 'transfer_in', 'transfer_out'], required: true },
  quantityDelta: { type: Schema.Types.Decimal128, required: true },
  beforeQuantity: { type: Schema.Types.Decimal128, required: true },
  afterQuantity: { type: Schema.Types.Decimal128, required: true },
  sourceType: { type: String, enum: ['sale', 'purchase', 'return', 'adjustment', 'transfer', 'opening'], required: true },
  sourceId: { type: Schema.Types.ObjectId },
  reason: { type: String, trim: true, maxlength: 500 },
  actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, versionKey: false });
stockMovementSchema.index({ businessId: 1, productId: 1, createdAt: -1 });
stockMovementSchema.index({ businessId: 1, warehouseId: 1, createdAt: -1 });
stockMovementSchema.index({ businessId: 1, sourceType: 1, sourceId: 1 });
export const StockMovement = models.StockMovement ?? model('StockMovement', stockMovementSchema);
