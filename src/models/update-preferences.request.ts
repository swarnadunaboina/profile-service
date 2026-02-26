import { IsString, IsOptional, IsEnum, IsBoolean, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class NotificationPreferences {
  @IsOptional()
  @IsBoolean()
  email?: boolean;

  @IsOptional()
  @IsBoolean()
  sms?: boolean;

  @IsOptional()
  @IsBoolean()
  push?: boolean;
}

export class PrivacyPreferences {
  @IsOptional()
  @IsEnum(['public', 'private', 'friends'])
  profileVisibility?: string;

  @IsOptional()
  @IsBoolean()
  showEmail?: boolean;

  @IsOptional()
  @IsBoolean()
  showPhone?: boolean;
}

export class UpdatePreferencesRequest {
  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsEnum(['light', 'dark', 'system'])
  theme?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => NotificationPreferences)
  notifications?: NotificationPreferences;

  @IsOptional()
  @ValidateNested()
  @Type(() => PrivacyPreferences)
  privacy?: PrivacyPreferences;
}
