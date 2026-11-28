import { Types } from 'mongoose';

export interface UserPayload {
  _id: Types.ObjectId | string;
  username: string;
  email: string;
  image?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}
