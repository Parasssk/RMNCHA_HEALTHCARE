import { PartialType } from '@nestjs/mapped-types';
import { CreatePatientDto } from './create-patient.dto';
import { IsOptional, IsString, Matches } from 'class-validator';

export class UpdatePatientDto extends PartialType(CreatePatientDto) {
  @IsOptional()
  @IsString()
  @Matches(/^\d{12}$/, { message: 'Aadhar number must be 12 digits' })
  aadharNumber?: string;

  @IsOptional()
  @IsString()
  healthId?: string;
}