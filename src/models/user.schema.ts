import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ collection: 'users', timestamps: true })
export class User {
  @Prop({ type: String, required: true }) username: string;
  @Prop({ type: String, sparse: true }) email?: string;
  @Prop({ type: String, sparse: true }) phone?: string;
  @Prop({ type: String }) firstName?: string;
  @Prop({ type: String }) lastName?: string;
  @Prop({ type: String }) avatar?: string;
  @Prop({ type: String }) gender?: string;
  @Prop({ type: Date }) dateOfBirth?: Date;
  @Prop({ type: String }) nationality?: string;
  @Prop({ type: String }) maritalStatus?: string;
  @Prop({ type: String }) cityOfResidence?: string;
  @Prop({ type: String }) state?: string;
  @Prop({ type: String }) accountType?: string;
  @Prop({ type: Boolean }) isActive?: boolean;
  @Prop({ type: Object, default: {} }) preferences?: Record<string, unknown>;
  @Prop({ type: [Object], default: [] }) profileHistory?: Array<Record<string, unknown>>;
}
export const UserSchema = SchemaFactory.createForClass(User);
