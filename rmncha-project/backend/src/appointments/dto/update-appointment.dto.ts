import { IsString, IsEnum, IsDateString, IsOptional, IsInt, Min, Max, IsArray, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateAppointmentDto {
  @IsOptional()
  @IsDateString()
  scheduledDate?: string;

  @IsOptional()
  @IsString()
  scheduledTime?: string;

  @IsOptional()
  @IsEnum(['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'])
  status?: string;

  @IsOptional()
  @IsInt()
  @Min(15)
  @Max(480)
  duration?: number;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  symptoms?: string[];

  @IsOptional()
  @IsObject()
  vitalSigns?: any;

  @IsOptional()
  @IsObject()
  examination?: any;

  @IsOptional()
  @IsObject()
  diagnosis?: any;

  @IsOptional()
  @IsObject()
  treatment?: any;

  @IsOptional()
  @IsArray()
  labTests?: any[];

  @IsOptional()
  @IsArray()
  imaging?: any[];

  @IsOptional()
  @IsObject()
  notes?: any;
}
