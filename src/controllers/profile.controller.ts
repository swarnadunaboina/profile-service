import {
  Controller,
  Get,
  Put,
  Patch,
  Param,
  Body,
  Headers,
} from '@nestjs/common';
import { ProfileService } from '../services/profile.service';
import { UpdateProfileRequest } from '../models/update-profile.request';
import { UpdatePreferencesRequest } from '../models/update-preferences.request';
import { extractUserId } from '../utils/token.util';

/**
 * Profile Controller
 *
 * Token-resolved routes (no userId needed — extracted from Bearer token):
 *   GET    /profiles/me                   - Get own profile
 *   PUT    /profiles/me                   - Full update own profile
 *   PATCH  /profiles/me                   - Partial update own profile
 *   GET    /profiles/me/preferences       - Get own preferences
 *   PUT    /profiles/me/preferences       - Update own preferences
 *   GET    /profiles/me/history           - Get own profile history
 *
 * Explicit userId routes:
 *   GET    /profiles/:userId
 *   PUT    /profiles/:userId
 *   PATCH  /profiles/:userId
 *   GET    /profiles/:userId/preferences
 *   PUT    /profiles/:userId/preferences
 *   GET    /profiles/:userId/history
 *
 * IMPORTANT: /me routes MUST be declared before /:userId routes so NestJS
 * does not treat the literal string "me" as a userId parameter.
 */
@Controller('profiles')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {
    console.log('✅ ProfileController initialized');
  }

  // ════════════════════════════════════════════════════════════════════════════
  // /me routes — userId resolved from Bearer token (frontend sends no userId)
  // ════════════════════════════════════════════════════════════════════════════

  /** GET /profiles/me */
  @Get('me')
  async getMe(@Headers('authorization') authHeader: string) {
    const userId = extractUserId(authHeader);
    console.log(`📥 GET /profiles/me → userId: ${userId}`);
    return this.profileService.getProfile(userId, authHeader);
  }

  /** PUT /profiles/me */
  @Put('me')
  async updateMe(
    @Body() body: UpdateProfileRequest,
    @Headers('authorization') authHeader: string,
  ) {
    const userId = extractUserId(authHeader);
    console.log(`📥 PUT /profiles/me → userId: ${userId}`, body);
    return this.profileService.updateProfile(userId, body, authHeader);
  }

  /** PATCH /profiles/me */
  @Patch('me')
  async patchMe(
    @Body() body: Partial<UpdateProfileRequest>,
    @Headers('authorization') authHeader: string,
  ) {
    const userId = extractUserId(authHeader);
    console.log(`📥 PATCH /profiles/me → userId: ${userId}`, body);
    return this.profileService.patchProfile(userId, body, authHeader);
  }

  /** GET /profiles/me/preferences */
  @Get('me/preferences')
  async getMePreferences(@Headers('authorization') authHeader: string) {
    const userId = extractUserId(authHeader);
    console.log(`📥 GET /profiles/me/preferences → userId: ${userId}`);
    return this.profileService.getPreferences(userId, authHeader);
  }

  /** PUT /profiles/me/preferences */
  @Put('me/preferences')
  async updateMePreferences(
    @Body() body: UpdatePreferencesRequest,
    @Headers('authorization') authHeader: string,
  ) {
    const userId = extractUserId(authHeader);
    console.log(`📥 PUT /profiles/me/preferences → userId: ${userId}`, body);
    return this.profileService.updatePreferences(userId, body, authHeader);
  }

  /** GET /profiles/me/history */
  @Get('me/history')
  async getMeHistory(@Headers('authorization') authHeader: string) {
    const userId = extractUserId(authHeader);
    console.log(`📥 GET /profiles/me/history → userId: ${userId}`);
    return this.profileService.getProfileHistory(userId, authHeader);
  }

  // ─── GET /profiles/:userId ──────────────────────────────────────────────────
  /**
   * Retrieves the full profile of a user by userId.
   * The Authorization header (Bearer token) is forwarded to the DB layer
   * so it can verify the caller's identity.
   */
  @Get(':userId')
  async getProfile(
    @Param('userId') userId: string,
    @Headers('authorization') authHeader: string,
  ) {
    console.log(`📥 GET /profiles/${userId}`);
    return this.profileService.getProfile(userId, authHeader);
  }

  // ─── PUT /profiles/:userId ───────────────────────────────────────────────────
  /**
   * Fully replaces the user profile fields.
   * All provided fields will be written; omitted fields are cleared / defaulted.
   */
  @Put(':userId')
  async updateProfile(
    @Param('userId') userId: string,
    @Body() body: UpdateProfileRequest,
    @Headers('authorization') authHeader: string,
  ) {
    console.log(`📥 PUT /profiles/${userId}`, body);
    return this.profileService.updateProfile(userId, body, authHeader);
  }

  // ─── PATCH /profiles/:userId ─────────────────────────────────────────────────
  /**
   * Partially updates the user profile.
   * Only the fields present in the request body are modified.
   */
  @Patch(':userId')
  async patchProfile(
    @Param('userId') userId: string,
    @Body() body: Partial<UpdateProfileRequest>,
    @Headers('authorization') authHeader: string,
  ) {
    console.log(`📥 PATCH /profiles/${userId}`, body);
    return this.profileService.patchProfile(userId, body, authHeader);
  }

  // ─── GET /profiles/:userId/preferences ───────────────────────────────────────
  /**
   * Retrieves user preferences (theme, language, notifications, privacy).
   */
  @Get(':userId/preferences')
  async getPreferences(
    @Param('userId') userId: string,
    @Headers('authorization') authHeader: string,
  ) {
    console.log(`📥 GET /profiles/${userId}/preferences`);
    return this.profileService.getPreferences(userId, authHeader);
  }

  // ─── PUT /profiles/:userId/preferences ───────────────────────────────────────
  /**
   * Updates user preferences and settings.
   */
  @Put(':userId/preferences')
  async updatePreferences(
    @Param('userId') userId: string,
    @Body() body: UpdatePreferencesRequest,
    @Headers('authorization') authHeader: string,
  ) {
    console.log(`📥 PUT /profiles/${userId}/preferences`, body);
    return this.profileService.updatePreferences(userId, body, authHeader);
  }

  // ─── GET /profiles/:userId/history ───────────────────────────────────────────
  /**
   * Retrieves the profile change history (audit trail of field edits).
   */
  @Get(':userId/history')
  async getProfileHistory(
    @Param('userId') userId: string,
    @Headers('authorization') authHeader: string,
  ) {
    console.log(`📥 GET /profiles/${userId}/history`);
    return this.profileService.getProfileHistory(userId, authHeader);
  }
}
