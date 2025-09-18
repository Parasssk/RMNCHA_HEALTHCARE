import { IsString, IsNotEmpty, IsEnum, IsOptional, IsArray, IsNumber, IsBoolean, IsDateString, ValidateNested, IsMongoId, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';

export class CreateBenefitDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  value?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxAmount?: number;

  @IsOptional()
  @IsEnum(['one_time', 'monthly', 'quarterly', 'yearly', 'per_visit'])
  frequency?: string;
}

export class CreateAgeGroupDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(120)
  min?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(120)
  max?: number;
}

export class CreateTargetPopulationDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateAgeGroupDto)
  ageGroup?: CreateAgeGroupDto;

  @IsOptional()
  @IsEnum(['male', 'female', 'both'])
  gender?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  incomeGroup?: string[];

  @IsOptional()
  @IsEnum(['rural', 'urban', 'both'])
  location?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specialConditions?: string[];
}

export class CreateEligibilityDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  criteria?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredDocuments?: string[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  incomeLimit?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  familySizeLimit?: number;

  @IsOptional()
  @IsEnum(['none', 'district', 'state', 'national'])
  residencyRequirement?: string;
}

export class CreateCoverageDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  districts?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  blocks?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  villages?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  hospitals?: Types.ObjectId[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  healthWorkers?: Types.ObjectId[];
}

export class CreatePhaseDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsDateString()
  startDate?: Date;

  @IsOptional()
  @IsDateString()
  endDate?: Date;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateImplementationDto {
  @IsDateString()
  @IsNotEmpty()
  startDate: Date;

  @IsOptional()
  @IsDateString()
  endDate?: Date;

  @IsOptional()
  @IsEnum(['active', 'inactive', 'planned', 'completed', 'suspended'])
  status?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePhaseDto)
  phases?: CreatePhaseDto[];
}

export class CreateBudgetDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  allocated?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  utilized?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  disbursementSchedule?: string;
}

export class CreateMetricDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  target?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  current?: number;

  @IsOptional()
  @IsString()
  unit?: string;
}

export class CreatePerformanceDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  targetBeneficiaries?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  currentBeneficiaries?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  successRate?: number;

  @IsOptional()
  @IsDateString()
  lastAssessment?: Date;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMetricDto)
  metrics?: CreateMetricDto[];
}

export class CreateRequirementsDto {
  @IsOptional()
  @IsBoolean()
  registration?: boolean;

  @IsOptional()
  @IsBoolean()
  verification?: boolean;

  @IsOptional()
  @IsBoolean()
  approval?: boolean;

  @IsOptional()
  @IsBoolean()
  followUp?: boolean;
}

export class CreateDocumentRequirementDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsString()
  format?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxSize?: number;
}

export class CreateApplicationStepDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  order?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  estimatedTime?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredDocuments?: string[];
}

export class CreateApplicationProcessDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateApplicationStepDto)
  steps?: CreateApplicationStepDto[];

  @IsOptional()
  @IsString()
  estimatedProcessingTime?: string;

  @IsOptional()
  @IsString()
  appealProcess?: string;
}

export class CreateIndicatorDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  target?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  current?: number;

  @IsOptional()
  @IsString()
  frequency?: string;
}

export class CreateMonitoringDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateIndicatorDto)
  indicators?: CreateIndicatorDto[];

  @IsOptional()
  @IsString()
  reportingSchedule?: string;

  @IsOptional()
  @IsDateString()
  lastReport?: Date;
}

export class CreateNodalOfficerDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  designation?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;
}

export class CreateContactDto {
  @IsOptional()
  @IsString()
  helpline?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  officeAddress?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateNodalOfficerDto)
  nodalOfficer?: CreateNodalOfficerDto;
}

export class CreateSchemeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsEnum(['maternal', 'child', 'adolescent', 'family_planning', 'nutrition', 'immunization', 'general'])
  type: string;

  @IsEnum(['central', 'state', 'district', 'local'])
  category: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  objectives?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateTargetPopulationDto)
  targetPopulation?: CreateTargetPopulationDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateEligibilityDto)
  eligibility?: CreateEligibilityDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBenefitDto)
  benefits?: CreateBenefitDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateCoverageDto)
  coverage?: CreateCoverageDto;

  @ValidateNested()
  @Type(() => CreateImplementationDto)
  implementation: CreateImplementationDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateBudgetDto)
  budget?: CreateBudgetDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePerformanceDto)
  performance?: CreatePerformanceDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateRequirementsDto)
  requirements?: CreateRequirementsDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDocumentRequirementDto)
  documents?: CreateDocumentRequirementDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateApplicationProcessDto)
  applicationProcess?: CreateApplicationProcessDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateMonitoringDto)
  monitoring?: CreateMonitoringDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateContactDto)
  contact?: CreateContactDto;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}