import { IsString, IsNotEmpty, IsEnum, IsOptional, IsBoolean, IsNumber, IsArray, ValidateNested, IsEmail, IsPhoneNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAddressDto {
  @IsString()
  @IsNotEmpty()
  street: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsNotEmpty()
  pincode: string;

  @IsString()
  @IsOptional()
  district?: string;

  @IsString()
  @IsOptional()
  block?: string;

  @IsString()
  @IsOptional()
  village?: string;
}

export class CreateContactDto {
  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  emergency?: string;
}

export class CreateFacilitiesDto {
  @IsBoolean()
  @IsOptional()
  maternityWard?: boolean;

  @IsBoolean()
  @IsOptional()
  neonatalUnit?: boolean;

  @IsBoolean()
  @IsOptional()
  icu?: boolean;

  @IsBoolean()
  @IsOptional()
  operationTheater?: boolean;

  @IsBoolean()
  @IsOptional()
  laboratory?: boolean;

  @IsBoolean()
  @IsOptional()
  pharmacy?: boolean;
}

export class CreateStaffDto {
  @IsNumber()
  @IsOptional()
  doctors?: number;

  @IsNumber()
  @IsOptional()
  nurses?: number;

  @IsNumber()
  @IsOptional()
  midwives?: number;

  @IsNumber()
  @IsOptional()
  paramedics?: number;
}

export class CreateCapacityDto {
  @IsNumber()
  @IsOptional()
  beds?: number;

  @IsNumber()
  @IsOptional()
  maternityBeds?: number;

  @IsNumber()
  @IsOptional()
  icuBeds?: number;
}

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsBoolean()
  @IsOptional()
  available?: boolean;

  @IsString()
  @IsOptional()
  description?: string;
}

export class CreateSchemeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(['active', 'inactive', 'pending'])
  @IsOptional()
  status?: string;

  @IsOptional()
  startDate?: Date;

  @IsOptional()
  endDate?: Date;
}

export class CreateCoordinatesDto {
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @IsNumber()
  @IsOptional()
  longitude?: number;
}

export class CreateHospitalDocumentSchemaDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  url: string;
}

export class CreateHospitalDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  registrationNumber: string;

  @IsEnum(['government', 'private', 'trust', 'ngo'])
  type: string;

  @IsEnum(['primary', 'secondary', 'tertiary'])
  level: string;

  @ValidateNested()
  @Type(() => CreateAddressDto)
  address: CreateAddressDto;

  @ValidateNested()
  @Type(() => CreateContactDto)
  contact: CreateContactDto;

  @ValidateNested()
  @Type(() => CreateFacilitiesDto)
  @IsOptional()
  facilities?: CreateFacilitiesDto;

  @ValidateNested()
  @Type(() => CreateStaffDto)
  @IsOptional()
  staff?: CreateStaffDto;

  @ValidateNested()
  @Type(() => CreateCapacityDto)
  @IsOptional()
  capacity?: CreateCapacityDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateServiceDto)
  @IsOptional()
  services?: CreateServiceDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSchemeDto)
  @IsOptional()
  schemes?: CreateSchemeDto[];

  @ValidateNested()
  @Type(() => CreateCoordinatesDto)
  @IsOptional()
  coordinates?: CreateCoordinatesDto;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsNotEmpty()
  adminUser: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateHospitalDocumentSchemaDto)
  @IsOptional()
  documents?: CreateHospitalDocumentSchemaDto[];
}