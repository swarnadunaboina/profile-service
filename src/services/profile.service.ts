import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RedisApiClient } from '../redis/redis-api.client';
import { User, UserDocument } from '../models/user.schema';

const editable = ['firstName', 'lastName', 'email', 'phone', 'avatar', 'gender', 'dateOfBirth', 'nationality', 'maritalStatus', 'cityOfResidence', 'state', 'accountType', 'isActive'];
const defaults = { language: 'en', timezone: 'Asia/Kolkata', theme: 'light', notifications: { email: true, sms: true, push: true }, privacy: { profileVisibility: 'private', showEmail: false, showPhone: false } };

@Injectable()
export class ProfileService {
  constructor(@InjectModel(User.name) private readonly users: Model<UserDocument>, private readonly redis: RedisApiClient) {}
  private filter(id: string) { return Types.ObjectId.isValid(id) && id.length === 24 ? { _id: id } : { username: id }; }
  private clean(user: UserDocument) { const result: any = user.toObject(); delete result.password; return result; }

  async getProfile(userId: string, _auth?: string) {
    const cacheKey = `profile:${userId}`; const cached = await this.redis.cacheGet(cacheKey);
    if (cached) return JSON.parse(cached);
    const user = await this.users.findOne(this.filter(userId)); if (!user) throw new NotFoundException(`User '${userId}' not found`);
    const response = { statusCode: 200, message: 'Profile fetched successfully', data: this.clean(user) };
    this.redis.cacheSet(cacheKey, JSON.stringify(response), 300).catch(() => {}); return response;
  }
  async updateProfile(userId: string, body: Record<string, any>, _auth?: string) { return this.update(userId, body, 'PUT'); }
  async patchProfile(userId: string, body: Record<string, any>, _auth?: string) { return this.update(userId, body, 'PATCH'); }
  private async update(userId: string, body: Record<string, any>, method: 'PUT' | 'PATCH') {
    const changes = Object.fromEntries(Object.entries(body || {}).filter(([key, value]) => editable.includes(key) && value !== undefined));
    if (!Object.keys(changes).length) throw new BadRequestException(`No updatable fields. Allowed: ${editable.join(', ')}`);
    const current = await this.users.findOne(this.filter(userId)).lean(); if (!current) throw new NotFoundException(`User '${userId}' not found`);
    const diff: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(changes)) if (JSON.stringify((current as any)[key]) !== JSON.stringify(value)) diff[key] = { from: (current as any)[key] ?? null, to: value };
    const update: any = { $set: changes }; if (Object.keys(diff).length) update.$push = { profileHistory: { $each: [{ changedAt: new Date(), changedBy: userId, changes: diff }], $position: 0, $slice: 50 } };
    const user = await this.users.findOneAndUpdate(this.filter(userId), update, { new: true, runValidators: true }); if (!user) throw new NotFoundException(`User '${userId}' not found`);
    this.redis.cacheDel(`profile:${userId}`).catch(() => {});
    return { statusCode: 200, message: `Profile ${method === 'PUT' ? 'updated' : 'patched'} successfully`, data: this.clean(user) };
  }
  async getPreferences(userId: string, _auth?: string) { const user = await this.users.findOne(this.filter(userId)).lean(); if (!user) throw new NotFoundException(`User '${userId}' not found`); return { statusCode: 200, message: 'Preferences fetched successfully', data: { userId: (user as any)._id, username: (user as any).username, preferences: (user as any).preferences || defaults } }; }
  async updatePreferences(userId: string, body: Record<string, any>, _auth?: string) { const user = await this.users.findOne(this.filter(userId)); if (!user) throw new NotFoundException(`User '${userId}' not found`); const current: any = user.preferences || {}; const preferences = { ...defaults, ...current, ...body, notifications: { ...defaults.notifications, ...(current.notifications || {}), ...(body.notifications || {}) }, privacy: { ...defaults.privacy, ...(current.privacy || {}), ...(body.privacy || {}) } }; user.set('preferences', preferences); await user.save(); this.redis.cacheDel(`profile:${userId}`).catch(() => {}); return { statusCode: 200, message: 'Preferences updated successfully', data: { userId: user.id, username: user.username, preferences } }; }
  async getProfileHistory(userId: string, _auth?: string) { const user = await this.users.findOne(this.filter(userId)).lean(); if (!user) throw new NotFoundException(`User '${userId}' not found`); const history = (user as any).profileHistory || []; return { statusCode: 200, message: 'Profile history fetched successfully', data: { userId: (user as any)._id, username: (user as any).username, totalChanges: history.length, history } }; }
}
