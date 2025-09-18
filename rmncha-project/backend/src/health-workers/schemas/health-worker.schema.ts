import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type HealthWorkerDocument = HealthWorker & Document;

@Schema()
export class Qualification {
  @Prop()
  degree: string;

  @Prop()
  institution: string;

  @Prop()
  year: number;

  @Prop()
  specialization: string;
}

@Schema()
export class Certification {
  @Prop({ required: true })
  name: string;

  @Prop()
  issuingAuthority: string;

  @Prop()
  issueDate: Date;

  @Prop()
  expiryDate: Date;

  @Prop({ enum: ['active', 'expired', 'pending_renewal'], default: 'active' })
  status: string;
}

@Schema()
export class WorkArea {
  @Prop({ required: true })
  district: string;

  @Prop({ required: true })
  block: string;

  @Prop()
  village: string;

  @Prop()
  pincode: string;

  @Prop()
  population: number;

  @Prop([String])
  coverageAreas: string[];
}

@Schema()
export class Employment {
  @Prop({ required: true })
  joiningDate: Date;

  @Prop({ enum: ['active', 'inactive', 'suspended', 'retired'], default: 'active' })
  status: string;

  @Prop()
  salary: number;

  @Prop()
  contractType: string;

  @Prop()
  contractEndDate: Date;

  @Prop()
  lastPromotionDate: Date;
}

@Schema()
export class Performance {
  @Prop({ default: 0 })
  patientsServed: number;

  @Prop({ default: 0 })
  homeVisits: number;

  @Prop({ default: 0 })
  immunizationsGiven: number;

  @Prop({ default: 0 })
  deliveriesAttended: number;

  @Prop({ default: 0 })
  healthEducationSessions: number;

  @Prop()
  lastUpdated: Date;
}

@Schema()
export class AssignedPatient {
  @Prop({ type: Types.ObjectId, ref: 'Patient', required: true })
  patient: Types.ObjectId;

  @Prop({ required: true })
  assignedDate: Date;

  @Prop({ enum: ['active', 'transferred', 'completed'], default: 'active' })
  status: string;

  @Prop()
  notes: string;
}

@Schema({ timestamps: true })
export class HealthWorker {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId;

  @Prop({ required: true, unique: true, trim: true })
  workerId: string;

  @Prop({ 
    enum: ['asha', 'anm', 'lhv', 'doctor', 'nurse', 'midwife', 'paramedic'], 
    required: true 
  })
  type: string;

  @Prop({ required: true, trim: true })
  designation: string;

  @Prop([Qualification])
  qualifications: Qualification[];

  @Prop([Certification])
  certifications: Certification[];

  @Prop({ type: WorkArea, required: true })
  workArea: WorkArea;

  @Prop({ type: Employment, required: true })
  employment: Employment;

  @Prop({ type: Performance })
  performance: Performance;

  @Prop({ type: Types.ObjectId, ref: 'Hospital' })
  assignedHospital: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'HealthWorker' })
  supervisor: Types.ObjectId;

  @Prop([{ type: Types.ObjectId, ref: 'HealthWorker' }])
  subordinates: Types.ObjectId[];

  @Prop([AssignedPatient])
  assignedPatients: AssignedPatient[];

  @Prop({ default: true })
  isActive: boolean;
}

export const HealthWorkerSchema = SchemaFactory.createForClass(HealthWorker);

// Add indexes for better query performance
HealthWorkerSchema.index({ workerId: 1 });
HealthWorkerSchema.index({ type: 1 });
HealthWorkerSchema.index({ 'workArea.district': 1, 'workArea.block': 1 });
HealthWorkerSchema.index({ assignedHospital: 1 });
HealthWorkerSchema.index({ supervisor: 1 });
HealthWorkerSchema.index({ 'employment.status': 1 });