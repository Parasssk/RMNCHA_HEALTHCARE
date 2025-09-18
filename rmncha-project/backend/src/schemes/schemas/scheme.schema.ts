import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SchemeDocument = Scheme & Document;

@Schema({ _id: false })
export class Benefit {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop()
  value: number;

  @Prop()
  unit: string;

  @Prop()
  maxAmount: number;

  @Prop({ enum: ['one_time', 'monthly', 'quarterly', 'yearly', 'per_visit'] })
  frequency: string;
}

@Schema({ _id: false })
export class AgeGroup {
  @Prop()
  min: number;

  @Prop()
  max: number;
}

@Schema({ _id: false })
export class TargetPopulation {
  @Prop({ type: AgeGroup })
  ageGroup: AgeGroup;

  @Prop({ enum: ['male', 'female', 'both'] })
  gender: string;

  @Prop([String])
  incomeGroup: string[];

  @Prop({ enum: ['rural', 'urban', 'both'] })
  location: string;

  @Prop([String])
  specialConditions: string[];
}

@Schema({ _id: false })
export class Eligibility {
  @Prop([String])
  criteria: string[];

  @Prop([String])
  requiredDocuments: string[];

  @Prop()
  incomeLimit: number;

  @Prop()
  familySizeLimit: number;

  @Prop({ enum: ['none', 'district', 'state', 'national'] })
  residencyRequirement: string;
}

@Schema({ _id: false })
export class Coverage {
  @Prop([String])
  districts: string[];

  @Prop([String])
  blocks: string[];

  @Prop([String])
  villages: string[];

  @Prop([{ type: Types.ObjectId, ref: 'Hospital' }])
  hospitals: Types.ObjectId[];

  @Prop([{ type: Types.ObjectId, ref: 'HealthWorker' }])
  healthWorkers: Types.ObjectId[];
}

@Schema({ _id: false })
export class Phase {
  @Prop()
  name: string;

  @Prop()
  startDate: Date;

  @Prop()
  endDate: Date;

  @Prop()
  status: string;

  @Prop()
  description: string;
}

@Schema({ _id: false })
export class Implementation {
  @Prop({ required: true })
  startDate: Date;

  @Prop()
  endDate: Date;

  @Prop({ 
    enum: ['active', 'inactive', 'planned', 'completed', 'suspended'],
    default: 'active'
  })
  status: string;

  @Prop([Phase])
  phases: Phase[];
}

@Schema({ _id: false })
export class Budget {
  @Prop()
  allocated: number;

  @Prop()
  utilized: number;

  @Prop({ default: 'INR' })
  currency: string;

  @Prop()
  source: string;

  @Prop()
  disbursementSchedule: string;
}

@Schema({ _id: false })
export class Metric {
  @Prop()
  name: string;

  @Prop()
  target: number;

  @Prop()
  current: number;

  @Prop()
  unit: string;
}

@Schema({ _id: false })
export class Performance {
  @Prop()
  targetBeneficiaries: number;

  @Prop()
  currentBeneficiaries: number;

  @Prop()
  successRate: number;

  @Prop()
  lastAssessment: Date;

  @Prop([Metric])
  metrics: Metric[];
}

@Schema({ _id: false })
export class Requirements {
  @Prop({ default: true })
  registration: boolean;

  @Prop({ default: true })
  verification: boolean;

  @Prop({ default: true })
  approval: boolean;

  @Prop({ default: false })
  followUp: boolean;
}

@Schema({ _id: false })
export class DocumentRequirement {
  @Prop()
  name: string;

  @Prop()
  type: string;

  @Prop({ default: false })
  required: boolean;

  @Prop()
  format: string;

  @Prop()
  maxSize: number;
}

@Schema({ _id: false })
export class ApplicationStep {
  @Prop()
  order: number;

  @Prop()
  name: string;

  @Prop()
  description: string;

  @Prop()
  estimatedTime: string;

  @Prop([String])
  requiredDocuments: string[];
}

@Schema({ _id: false })
export class ApplicationProcess {
  @Prop([ApplicationStep])
  steps: ApplicationStep[];

  @Prop()
  estimatedProcessingTime: string;

  @Prop()
  appealProcess: string;
}

@Schema({ _id: false })
export class Indicator {
  @Prop()
  name: string;

  @Prop()
  description: string;

  @Prop()
  target: number;

  @Prop()
  current: number;

  @Prop()
  frequency: string;
}

@Schema({ _id: false })
export class Monitoring {
  @Prop([Indicator])
  indicators: Indicator[];

  @Prop()
  reportingSchedule: string;

  @Prop()
  lastReport: Date;
}

@Schema({ _id: false })
export class NodalOfficer {
  @Prop()
  name: string;

  @Prop()
  designation: string;

  @Prop()
  phone: string;

  @Prop()
  email: string;
}

@Schema({ _id: false })
export class Contact {
  @Prop()
  helpline: string;

  @Prop()
  email: string;

  @Prop()
  website: string;

  @Prop()
  officeAddress: string;

  @Prop({ type: NodalOfficer })
  nodalOfficer: NodalOfficer;
}

@Schema({ timestamps: true })
export class Scheme {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true })
  code: string;

  @Prop({ 
    required: true,
    enum: ['maternal', 'child', 'adolescent', 'family_planning', 'nutrition', 'immunization', 'general']
  })
  type: string;

  @Prop({ 
    required: true,
    enum: ['central', 'state', 'district', 'local']
  })
  category: string;

  @Prop({ required: true })
  description: string;

  @Prop([String])
  objectives: string[];

  @Prop({ type: TargetPopulation })
  targetPopulation: TargetPopulation;

  @Prop({ type: Eligibility })
  eligibility: Eligibility;

  @Prop([Benefit])
  benefits: Benefit[];

  @Prop({ type: Coverage })
  coverage: Coverage;

  @Prop({ type: Implementation })
  implementation: Implementation;

  @Prop({ type: Budget })
  budget: Budget;

  @Prop({ type: Performance })
  performance: Performance;

  @Prop({ type: Requirements })
  requirements: Requirements;

  @Prop([DocumentRequirement])
  documents: DocumentRequirement[];

  @Prop({ type: ApplicationProcess })
  applicationProcess: ApplicationProcess;

  @Prop({ type: Monitoring })
  monitoring: Monitoring;

  @Prop({ type: Contact })
  contact: Contact;

  @Prop({ default: true })
  isActive: boolean;
}

export const SchemeSchema = SchemaFactory.createForClass(Scheme);

// Indexes for efficient queries
SchemeSchema.index({ code: 1 });
SchemeSchema.index({ type: 1 });
SchemeSchema.index({ category: 1 });
SchemeSchema.index({ 'implementation.status': 1 });
SchemeSchema.index({ 'coverage.districts': 1 });

// Virtual for scheme status
SchemeSchema.virtual('isCurrentlyActive').get(function() {
  if (this.implementation.status !== 'active') return false;
  
  const now = new Date();
  if (this.implementation.startDate > now) return false;
  if (this.implementation.endDate && this.implementation.endDate < now) return false;
  
  return true;
});

// Virtual for coverage summary
SchemeSchema.virtual('coverageSummary').get(function() {
  const coverage = this.coverage;
  return {
    districts: coverage.districts.length,
    blocks: coverage.blocks.length,
    villages: coverage.villages.length,
    hospitals: coverage.hospitals.length,
    healthWorkers: coverage.healthWorkers.length
  };
});

// Method to check eligibility
SchemeSchema.methods.checkEligibility = function(patient: any) {
  const eligibility = this.eligibility;
  
  // Check age group
  if (eligibility.ageGroup) {
    const age = patient.age;
    if (age < eligibility.ageGroup.min || age > eligibility.ageGroup.max) {
      return { eligible: false, reason: 'Age not in required range' };
    }
  }
  
  // Check gender
  if (eligibility.gender !== 'both' && patient.user.profile.gender !== eligibility.gender) {
    return { eligible: false, reason: 'Gender not eligible' };
  }
  
  // Check income group
  if (eligibility.incomeLimit && patient.socioeconomic.income === 'high') {
    return { eligible: false, reason: 'Income exceeds limit' };
  }
  
  // Check family size
  if (eligibility.familySizeLimit && patient.socioeconomic.familySize > eligibility.familySizeLimit) {
    return { eligible: false, reason: 'Family size exceeds limit' };
  }
  
  return { eligible: true, reason: 'All criteria met' };
};

// Static method to get active schemes
SchemeSchema.statics.getActiveSchemes = function() {
  return this.find({
    'implementation.status': 'active',
    'implementation.startDate': { $lte: new Date() },
    $or: [
      { 'implementation.endDate': { $exists: false } },
      { 'implementation.endDate': { $gte: new Date() } }
    ]
  });
};

// Static method to get schemes by location
SchemeSchema.statics.getSchemesByLocation = function(district: string, block?: string) {
  return this.find({
    'implementation.status': 'active',
    $or: [
      { 'coverage.districts': district },
      { 'coverage.blocks': block }
    ]
  });
};