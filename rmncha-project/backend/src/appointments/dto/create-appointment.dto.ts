import { IsString, IsMongoId, IsEnum, IsDateString, IsOptional, IsInt, Min, Max, IsArray, ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAppointmentDto {
  @IsMongoId()
  @IsNotEmpty()
  patient: string;

  @IsMongoId()
  @IsNotEmpty()
  hospital: string;

  @IsOptional()
  @IsMongoId()
  healthWorker?: string;

  @IsEnum(['antenatal', 'postnatal', 'general', 'emergency', 'followup', 'immunization', 'family_planning'])
  type: string;

  @IsOptional()
  @IsEnum(['routine', 'urgent', 'emergency'])
  category?: string;

  @IsDateString()
  scheduledDate: string;

  @IsString()
  @IsNotEmpty()
  scheduledTime: string;

  @IsOptional()
  @IsInt()
  @Min(15)
  @Max(480)
  duration?: number;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  symptoms?: string[];
}
