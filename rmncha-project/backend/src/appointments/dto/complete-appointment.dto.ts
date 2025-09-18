import { IsString, IsNotEmpty, IsArray, IsOptional, IsObject } from 'class-validator';

export class CompleteAppointmentDto {
  @IsString()
  @IsNotEmpty()
  'diagnosis.primary': string;

  @IsArray()
  @IsString({ each: true })
  'treatment.recommendations': string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  'diagnosis.secondary'?: string[];

  @IsOptional()
  @IsString()
  'diagnosis.icd10Code'?: string;

  @IsOptional()
  @IsObject()
  vitalSigns?: any;

  @IsOptional()
  @IsObject()
  examination?: any;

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
