import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosRequestConfig } from 'axios';
import { UpdateProfileRequest } from '../models/update-profile.request';
import { UpdatePreferencesRequest } from '../models/update-preferences.request';

@Injectable()
export class ProfileService {
  private mongodbBaseURL: string;

  constructor(private configService: ConfigService) {
    this.mongodbBaseURL = this.configService.get<string>('endPoints.mongodbApi');
    console.log('🔗 Profile Service → MongoDB Base URL:', this.mongodbBaseURL);
  }

  // ─── Helper: build axios config with forwarded auth ─────────────────────────
  private buildConfig(authHeader?: string): AxiosRequestConfig {
    return authHeader
      ? { headers: { Authorization: authHeader } }
      : {};
  }

  // ─── Helper: uniform error handler ─────────────────────────────────────────
  private handleError(error: any, context: string): never {
    const message = error?.response?.data?.message || error?.message || `${context} failed`;
    const status  = error?.response?.status  || HttpStatus.INTERNAL_SERVER_ERROR;
    console.error(`❌ ${context}:`, message);
    throw new HttpException({ message, context }, status);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // GET /profiles/:userId
  // ─────────────────────────────────────────────────────────────────────────────
  /**
   * Fetches the full profile of a user from the DB layer.
   * DB layer endpoint: GET /profile/:userId
   */
  async getProfile(userId: string, authHeader?: string) {
    try {
      const url = `${this.mongodbBaseURL}/profile/${userId}`;
      console.log('🔍 Calling:', url);
      const response = await axios.get(url, this.buildConfig(authHeader));
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'Get Profile');
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // PUT /profiles/:userId
  // ─────────────────────────────────────────────────────────────────────────────
  /**
   * Fully replaces user profile fields.
   * DB layer endpoint: PUT /profile/:userId
   */
  async updateProfile(userId: string, body: UpdateProfileRequest, authHeader?: string) {
    try {
      const url = `${this.mongodbBaseURL}/profile/${userId}`;
      console.log('🔍 Calling (PUT):', url, body);
      const response = await axios.put(url, body, this.buildConfig(authHeader));
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'Update Profile (PUT)');
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // PATCH /profiles/:userId
  // ─────────────────────────────────────────────────────────────────────────────
  /**
   * Partially updates user profile fields.
   * DB layer endpoint: PATCH /profile/:userId
   */
  async patchProfile(userId: string, body: Partial<UpdateProfileRequest>, authHeader?: string) {
    try {
      const url = `${this.mongodbBaseURL}/profile/${userId}`;
      console.log('🔍 Calling (PATCH):', url, body);
      const response = await axios.patch(url, body, this.buildConfig(authHeader));
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'Patch Profile');
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // GET /profiles/:userId/preferences
  // ─────────────────────────────────────────────────────────────────────────────
  /**
   * Retrieves user preferences (theme, language, notifications, privacy).
   * DB layer endpoint: GET /profile/:userId/preferences
   */
  async getPreferences(userId: string, authHeader?: string) {
    try {
      const url = `${this.mongodbBaseURL}/profile/${userId}/preferences`;
      console.log('🔍 Calling:', url);
      const response = await axios.get(url, this.buildConfig(authHeader));
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'Get Preferences');
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // PUT /profiles/:userId/preferences
  // ─────────────────────────────────────────────────────────────────────────────
  /**
   * Updates user preferences and settings.
   * DB layer endpoint: PUT /profile/:userId/preferences
   */
  async updatePreferences(userId: string, body: UpdatePreferencesRequest, authHeader?: string) {
    try {
      const url = `${this.mongodbBaseURL}/profile/${userId}/preferences`;
      console.log('🔍 Calling (PUT):', url, body);
      const response = await axios.put(url, body, this.buildConfig(authHeader));
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'Update Preferences');
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // GET /profiles/:userId/history
  // ─────────────────────────────────────────────────────────────────────────────
  /**
   * Retrieves the profile change history / audit trail.
   * DB layer endpoint: GET /profile/:userId/history
   */
  async getProfileHistory(userId: string, authHeader?: string) {
    try {
      const url = `${this.mongodbBaseURL}/profile/${userId}/history`;
      console.log('🔍 Calling:', url);
      const response = await axios.get(url, this.buildConfig(authHeader));
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'Get Profile History');
    }
  }
}
