import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document as MongooseDocument, Types } from 'mongoose';
import { User } from '../users/schemas/user.schema';

export type HospitalDocument = Hospital & MongooseDocument;

@Schema()
export class Address {
  @Prop({ required: true })
  street: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  state: string;

  @Prop({ required: true })
  pincode: string;

  @Prop()
  district?: string;

  @Prop()
  block?: string;

  @Prop()
  village?: string;
}

@Schema()
export class Contact {
  @Prop({ required: true })
  phone: string;

  @Prop()
  email?: string;

  @Prop()
  emergency?: string;
}

@Schema()
export class Facilities {
  @Prop({ default: false })
  maternityWard: boolean;

  @Prop({ default: false })
  neonatalUnit: boolean;

  @Prop({ default: false })
  icu: boolean;

  @Prop({ default: false })
  operationTheater: boolean;

  @Prop({ default: false })
  laboratory: boolean;

  @Prop({ default: false })
  pharmacy: boolean;
}

@Schema()
export class Staff {
  @Prop({ default: 0 })
  doctors: number;

  @Prop({ default: 0 })
  nurses: number;

  @Prop({ default: 0 })
  midwives: number;

  @Prop({ default: 0 })
  paramedics: number;
}

@Schema()
export class Capacity {
  @Prop({ default: 0 })
  beds: number;

  @Prop({ default: 0 })
  maternityBeds: number;

  @Prop({ default: 0 })
  icuBeds: number;
}

@Schema()
export class Service {
  @Prop()
  name: string;

  @Prop({ default: false })
  available: boolean;

  @Prop()
  description?: string;
}

@Schema()
export class Scheme {
  @Prop()
  name: string;

  @Prop({ enum: ['active', 'inactive', 'pending'], default: 'pending' })
  status: string;

  @Prop()
  startDate?: Date;

  @Prop()
  endDate?: Date;
}

@Schema()
export class Coordinates {
  @Prop()
  latitude?: number;

  @Prop()
  longitude?: number;
}

@Schema()
export class HospitalDocumentSchema {
  @Prop()
  name: string;

  @Prop()
  type: string;

  @Prop()
  url: string;

  @Prop({ default: Date.now })
  uploadedAt: Date;
}

@Schema({ timestamps: true })
export class Hospital {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true })
  registrationNumber: string;

  @Prop({ enum: ['government', 'private', 'trust', 'ngo'], required: true })
  type: string;

  @Prop({ enum: ['primary', 'secondary', 'tertiary'], required: true })
  level: string;

  @Prop({ type: Address, required: true })
  address: Address;

  @Prop({ type: Contact, required: true })
  contact: Contact;

  @Prop({ type: Facilities })
  facilities: Facilities;

  @Prop({ type: Staff })
  staff: Staff;

  @Prop({ type: Capacity })
  capacity: Capacity;

  @Prop({ type: [Service] })
  services: Service[];

  @Prop({ type: [Scheme] })
  schemes: Scheme[];

  @Prop({ type: Coordinates })
  coordinates: Coordinates;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  adminUser: Types.ObjectId | User;

  @Prop({ type: [HospitalDocumentSchema] })
  documents: HospitalDocumentSchema[];
}

export const HospitalSchema = SchemaFactory.createForClass(Hospital);

// Create indexes
HospitalSchema.index({ 'address.district': 1, 'address.block': 1 });
HospitalSchema.index({ coordinates: '2dsphere' });

// Virtual for full address
HospitalSchema.virtual('fullAddress').get(function() {
  const address = this.address;
  return `${address.street}, ${address.city}, ${address.state} - ${address.pincode}`;
});

// Method to check if hospital provides a service
HospitalSchema.methods.providesService = function(serviceName: string) {
  return this.services.some(service => 
    service.name.toLowerCase() === serviceName.toLowerCase() && service.available
  );
};

// Method to get active schemes
HospitalSchema.methods.getActiveSchemes = function() {
  return this.schemes.filter(scheme => scheme.status === 'active');
};