import { IsString, IsEnum, IsOptional, IsNumber, IsArray, IsDateString, IsBoolean, IsMongoId, ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateQualificationDto {
  @IsOptional()
  @IsString()
  degree?: string;

  @IsOptional()
  @IsString()
  institution?: string;

  @IsOptional()
  @IsNumber()
  year?: number;

  @IsOptional()
  @IsString()
  specialization?: string;
}

export class CreateCertificationDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  issuingAuthority?: string;

  @IsOptional()
  @IsDateString()
  issueDate?: Date;

  @IsOptional()
  @IsDateString()
  expiryDate?: Date;

  @IsOptional()
  @IsEnum(['active', 'expired', 'pending_renewal'])
  status?: string;
}

export class CreateWorkAreaDto {
  @IsNotEmpty()
  @IsString()
  district: string;

  @IsNotEmpty()
  @IsString()
  block: string;

  @IsOptional()
  @IsString()
  village?: string;

  @IsOptional()
  @IsString()
  pincode?: string;

  @IsOptional()
  @IsNumber()
  population?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  coverageAreas?: string[];
}

export class CreateEmploymentDto {
  @IsNotEmpty()
  @IsDateString()
  joiningDate: Date;

  @IsOptional()
  @IsEnum(['active', 'inactive', 'suspended', 'retired'])
  status?: string;

  @IsOptional()
  @IsNumber()
  salary?: number;

  @IsOptional()
  @IsString()
  contractType?: string;

  @IsOptional()
  @IsDateString()
  contractEndDate?: Date;

  @IsOptional()
  @IsDateString()
  lastPromotionDate?: Date;
}

export class CreatePerformanceDto {
  @IsOptional()
  @IsNumber()
  patientsServed?: number;

  @IsOptional()
  @IsNumber()
  homeVisits?: number;

  @IsOptional()
  @IsNumber()
  immunizationsGiven?: number;

  @IsOptional()
  @IsNumber()
  deliveriesAttended?: number;

  @IsOptional()
  @IsNumber()
  healthEducationSessions?: number;

  @IsOptional()
  @IsDateString()
  lastUpdated?: Date;
}

export class CreateAssignedPatientDto {
  @IsNotEmpty()
  @IsMongoId()
  patient: string;

  @IsNotEmpty()
  @IsDateString()
  assignedDate: Date;

  @IsOptional()
  @IsEnum(['active', 'transferred', 'completed'])
  status?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateHealthWorkerDto {
  @IsNotEmpty()
  @IsMongoId()
  user: string;

  @IsNotEmpty()
  @IsString()
  workerId: string;

  @IsNotEmpty()
  @IsEnum(['asha', 'anm', 'lhv', 'doctor', 'nurse', 'midwife', 'paramedic'])
  type: string;

  @IsNotEmpty()
  @IsString()
  designation: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQualificationDto)
  qualifications?: CreateQualificationDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCertificationDto)
  certifications?: CreateCertificationDto[];

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CreateWorkAreaDto)
  workArea: CreateWorkAreaDto;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CreateEmploymentDto)
  employment: CreateEmploymentDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePerformanceDto)
  performance?: CreatePerformanceDto;

  @IsOptional()
  @IsMongoId()
  assignedHospital?: string;

  @IsOptional()
  @IsMongoId()
  supervisor?: string;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  subordinates?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAssignedPatientDto)
  assignedPatients?: CreateAssignedPatientDto[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}