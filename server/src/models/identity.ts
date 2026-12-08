import { Schema, model, models } from 'mongoose';

export const permissionKeys = [
  'dashboard:read', 'users:manage', 'roles:manage', 'products:read', 'products:write',
  'categories:manage', 'inventory:read', 'inventory:adjust', 'sales:read', 'sales:create',
  'sales:return', 'purchases:read', 'purchases:write', 'customers:manage', 'suppliers:manage',
  'finance:read', 'finance:write', 'reports:read', 'settings:manage', 'pos:backorder',
] as const;

const roleSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  key: { type: String, required: true, lowercase: true, trim: true },
  permissions: { type: [String], enum: permissionKeys, default: [] },
  isSystem: { type: Boolean, default: false },
}, { timestamps: true, versionKey: false });
roleSchema.index({ businessId: 1, key: 1 }, { unique: true });
export const Role = models.Role ?? model('Role', roleSchema);

const userSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
  branchIds: [{ type: Schema.Types.ObjectId, ref: 'Branch' }],
  roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  preferences: { locale: { type: String, enum: ['en', 'ps'], default: 'en' }, theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' } },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  lastLoginAt: Date,
  passwordChangedAt: Date,
}, { timestamps: true, versionKey: false });
userSchema.index({ businessId: 1, email: 1 }, { unique: true });
export const User = models.User ?? model('User', userSchema);

const refreshSessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  tokenHash: { type: String, required: true, select: false },
  expiresAt: { type: Date, required: true },
  revokedAt: Date,
  replacedBySessionId: { type: Schema.Types.ObjectId, ref: 'RefreshSession' },
}, { timestamps: true, versionKey: false });
refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
refreshSessionSchema.index({ userId: 1, revokedAt: 1 });
export const RefreshSession = models.RefreshSession ?? model('RefreshSession', refreshSessionSchema);
