import { IsOptional, IsString, IsBoolean, IsNumber, IsArray, IsEnum, IsDateString, Matches, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';

export class CreateEmergencyContactDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  relationship?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9+\-\s()]+$/, { message: 'Invalid phone number format' })
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;
}

export class CreatePreviousSurgeryDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsDateString()
  date?: Date;

  @IsOptional()
  @IsString()
  hospital?: string;
}

export class CreateMedicationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  dosage?: string;

  @IsOptional()
  @IsString()
  frequency?: string;

  @IsOptional()
  @IsDateString()
  startDate?: Date;

  @IsOptional()
  @IsDateString()
  endDate?: Date;
}

export class CreateMedicalHistoryDto {
  @IsOptional()
  @IsEnum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], { message: 'Invalid blood group' })
  bloodGroup?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  chronicConditions?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePreviousSurgeryDto)
  previousSurgeries?: CreatePreviousSurgeryDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMedicationDto)
  medications?: CreateMedicationDto[];
}

export class CreatePregnancyDetailsDto {
  @IsOptional()
  @IsDateString()
  lmp?: Date;

  @IsOptional()
  @IsDateString()
  edd?: Date;

  @IsOptional()
  @IsNumber()
  pregnancyWeek?: number;

  @IsOptional()
  @IsBoolean()
  highRisk?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  riskFactors?: string[];

  @IsOptional()
  @IsNumber()
  previousPregnancies?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  previousComplications?: string[];
}

export class CreateAntenatalVisitDto {
  @IsOptional()
  @IsDateString()
  date?: Date;

  @IsOptional()
  @IsString()
  hospital?: string;

  @IsOptional()
  @IsString()
  doctor?: string;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsString()
  bloodPressure?: string;

  @IsOptional()
  @IsNumber()
  hemoglobin?: number;

  @IsOptional()
  @IsString()
  urineTest?: string;

  @IsOptional()
  @IsString()
  ultrasound?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateAntenatalCareDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAntenatalVisitDto)
  visits?: CreateAntenatalVisitDto[];

  @IsOptional()
  @IsDateString()
  nextVisit?: Date;
}

export class CreateDeliveryDetailsDto {
  @IsOptional()
  @IsDateString()
  date?: Date;

  @IsOptional()
  @IsString()
  hospital?: string;

  @IsOptional()
  @IsEnum(['normal', 'cesarean', 'assisted', 'emergency'])
  type?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  complications?: string[];

  @IsOptional()
  @IsEnum(['successful', 'complications', 'referral'])
  outcome?: string;
}

export class CreateMaternalHealthDto {
  @IsOptional()
  @IsBoolean()
  isPregnant?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePregnancyDetailsDto)
  pregnancyDetails?: CreatePregnancyDetailsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateAntenatalCareDto)
  antenatalCare?: CreateAntenatalCareDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateDeliveryDetailsDto)
  deliveryDetails?: CreateDeliveryDetailsDto;
}

export class CreateImmunizationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsDateString()
  date?: Date;

  @IsOptional()
  @IsEnum(['completed', 'pending', 'overdue'])
  status?: string;
}

export class CreateGrowthMonitoringDto {
  @IsOptional()
  @IsDateString()
  date?: Date;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsNumber()
  headCircumference?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateChildHealthDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: Date;

  @IsOptional()
  @IsEnum(['male', 'female'])
  gender?: string;

  @IsOptional()
  @IsNumber()
  birthWeight?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateImmunizationDto)
  immunization?: CreateImmunizationDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGrowthMonitoringDto)
  growthMonitoring?: CreateGrowthMonitoringDto[];
}

export class CreateFamilyPlanningDto {
  @IsOptional()
  @IsEnum(['none', 'condom', 'pills', 'iud', 'sterilization', 'other'])
  method?: string;

  @IsOptional()
  @IsDateString()
  startDate?: Date;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  sideEffects?: string[];

  @IsOptional()
  @IsDateString()
  followUp?: Date;
}

export class CreateNutritionDto {
  @IsOptional()
  @IsNumber()
  bmi?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryRestrictions?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supplements?: string[];

  @IsOptional()
  @IsBoolean()
  anemia?: boolean;

  @IsOptional()
  @IsDateString()
  lastNutritionAssessment?: Date;
}

export class CreateInsuranceDetailsDto {
  @IsOptional()
  @IsString()
  provider?: string;

  @IsOptional()
  @IsString()
  policyNumber?: string;

  @IsOptional()
  @IsString()
  coverage?: string;
}

export class CreateSocioeconomicDto {
  @IsOptional()
  @IsEnum(['below_poverty', 'low', 'middle', 'high'])
  income?: string;

  @IsOptional()
  @IsEnum(['illiterate', 'primary', 'secondary', 'higher_secondary', 'graduate', 'post_graduate'])
  education?: string;

  @IsOptional()
  @IsString()
  occupation?: string;

  @IsOptional()
  @IsNumber()
  familySize?: number;

  @IsOptional()
  @IsBoolean()
  hasInsurance?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateInsuranceDetailsDto)
  insuranceDetails?: CreateInsuranceDetailsDto;
}

export class CreatePatientDto {
  @IsString()
  user: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{12}$/, { message: 'Aadhar number must be 12 digits' })
  aadharNumber?: string;

  @IsOptional()
  @IsString()
  healthId?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateEmergencyContactDto)
  emergencyContact?: CreateEmergencyContactDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateMedicalHistoryDto)
  medicalHistory?: CreateMedicalHistoryDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateMaternalHealthDto)
  maternalHealth?: CreateMaternalHealthDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateChildHealthDto)
  childHealth?: CreateChildHealthDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateFamilyPlanningDto)
  familyPlanning?: CreateFamilyPlanningDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateNutritionDto)
  nutrition?: CreateNutritionDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateSocioeconomicDto)
  socioeconomic?: CreateSocioeconomicDto;

  @IsOptional()
  @IsString()
  assignedHealthWorker?: string;

  @IsOptional()
  @IsString()
  preferredHospital?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}