import { UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

export interface DecodedToken { sub: string; iat: number; exp: number; }

export function decodeToken(authHeader: string): DecodedToken {
  if (!authHeader) throw new UnauthorizedException('Authorization header is required');
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) throw new UnauthorizedException('Bearer token is missing');
  try {
    const segments = token.split('.').length;
    console.log('[Profile JWT] verifying', { tokenSegments: segments, hasConfiguredSecret: Boolean(process.env.JWT_SECRET), secretLength: process.env.JWT_SECRET?.length || 0 });
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'change-this-in-production') as DecodedToken;
    if (!payload.sub) throw new Error('Missing subject');
    console.log('[Profile JWT] verified', { userId: payload.sub, expiresAt: payload.exp ? new Date(payload.exp * 1000).toISOString() : null });
    return payload;
  } catch (error: any) {
    console.warn('[Profile JWT] rejected', { reason: error?.name || 'UnknownError', message: error?.message || 'Token verification failed' });
    throw new UnauthorizedException('Invalid or expired token');
  }
}
export function extractUserId(authHeader: string): string { return decodeToken(authHeader).sub; }
