import type { Types } from 'mongoose';

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: Types.ObjectId;
        businessId: Types.ObjectId;
        branchIds: Types.ObjectId[];
        roleId: Types.ObjectId;
        permissions: string[];
      };
    }
  }
}

export {};
