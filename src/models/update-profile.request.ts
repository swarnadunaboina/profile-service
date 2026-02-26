import { IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';

export class UpdateProfileRequest {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  avatar?: string;

  @IsOptional()
  @IsEnum(['Male', 'Female', 'Other', 'Prefer not to say'])
  gender?: string;

  @IsOptional()
  @IsString()
  nationality?: string;

  @IsOptional()
  @IsEnum(['Single', 'Married', 'Divorced', 'Widowed', 'Separated'])
  maritalStatus?: string;

  @IsOptional()
  @IsString()
  cityOfResidence?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsEnum(['personal', 'business'])
  accountType?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  dateOfBirth?: Date;
}
