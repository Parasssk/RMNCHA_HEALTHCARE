import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PatientDocument = Patient & Document;

@Schema()
export class EmergencyContact {
  @Prop()
  name: string;

  @Prop()
  relationship: string;

  @Prop()
  phone: string;

  @Prop()
  address: string;
}

@Schema()
export class PreviousSurgery {
  @Prop()
  name: string;

  @Prop()
  date: Date;

  @Prop()
  hospital: string;
}

@Schema()
export class Medication {
  @Prop()
  name: string;

  @Prop()
  dosage: string;

  @Prop()
  frequency: string;

  @Prop()
  startDate: Date;

  @Prop()
  endDate: Date;
}

@Schema()
export class MedicalHistory {
  @Prop({ enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] })
  bloodGroup: string;

  @Prop([String])
  allergies: string[];

  @Prop([String])
  chronicConditions: string[];

  @Prop([PreviousSurgery])
  previousSurgeries: PreviousSurgery[];

  @Prop([Medication])
  medications: Medication[];
}

@Schema()
export class PregnancyDetails {
  @Prop()
  lmp: Date; // Last Menstrual Period

  @Prop()
  edd: Date; // Expected Due Date

  @Prop()
  pregnancyWeek: number;

  @Prop({ default: false })
  highRisk: boolean;

  @Prop([String])
  riskFactors: string[];

  @Prop()
  previousPregnancies: number;

  @Prop([String])
  previousComplications: string[];
}

@Schema()
export class AntenatalVisit {
  @Prop()
  date: Date;

  @Prop({ type: Types.ObjectId, ref: 'Hospital' })
  hospital: Types.ObjectId;

  @Prop()
  doctor: string;

  @Prop()
  weight: number;

  @Prop()
  bloodPressure: string;

  @Prop()
  hemoglobin: number;

  @Prop()
  urineTest: string;

  @Prop()
  ultrasound: string;

  @Prop()
  notes: string;
}

@Schema()
export class AntenatalCare {
  @Prop([AntenatalVisit])
  visits: AntenatalVisit[];

  @Prop()
  nextVisit: Date;
}

@Schema()
export class DeliveryDetails {
  @Prop()
  date: Date;

  @Prop({ type: Types.ObjectId, ref: 'Hospital' })
  hospital: Types.ObjectId;

  @Prop({ enum: ['normal', 'cesarean', 'assisted', 'emergency'] })
  type: string;

  @Prop([String])
  complications: string[];

  @Prop({ enum: ['successful', 'complications', 'referral'] })
  outcome: string;
}

@Schema()
export class MaternalHealth {
  @Prop({ default: false })
  isPregnant: boolean;

  @Prop()
  pregnancyDetails: PregnancyDetails;

  @Prop()
  antenatalCare: AntenatalCare;

  @Prop()
  deliveryDetails: DeliveryDetails;
}

@Schema()
export class Immunization {
  @Prop()
  name: string;

  @Prop()
  date: Date;

  @Prop({ enum: ['completed', 'pending', 'overdue'] })
  status: string;
}

@Schema()
export class GrowthMonitoring {
  @Prop()
  date: Date;

  @Prop()
  weight: number;

  @Prop()
  height: number;

  @Prop()
  headCircumference: number;

  @Prop()
  notes: string;
}

@Schema()
export class ChildHealth {
  @Prop()
  name: string;

  @Prop()
  dateOfBirth: Date;

  @Prop({ enum: ['male', 'female'] })
  gender: string;

  @Prop()
  birthWeight: number;

  @Prop([Immunization])
  immunization: Immunization[];

  @Prop([GrowthMonitoring])
  growthMonitoring: GrowthMonitoring[];
}

@Schema()
export class FamilyPlanning {
  @Prop({ enum: ['none', 'condom', 'pills', 'iud', 'sterilization', 'other'] })
  method: string;

  @Prop()
  startDate: Date;

  @Prop([String])
  sideEffects: string[];

  @Prop()
  followUp: Date;
}

@Schema()
export class Nutrition {
  @Prop()
  bmi: number;

  @Prop([String])
  dietaryRestrictions: string[];

  @Prop([String])
  supplements: string[];

  @Prop({ default: false })
  anemia: boolean;

  @Prop()
  lastNutritionAssessment: Date;
}

@Schema()
export class InsuranceDetails {
  @Prop()
  provider: string;

  @Prop()
  policyNumber: string;

  @Prop()
  coverage: string;
}

@Schema()
export class Socioeconomic {
  @Prop({ enum: ['below_poverty', 'low', 'middle', 'high'] })
  income: string;

  @Prop({ enum: ['illiterate', 'primary', 'secondary', 'higher_secondary', 'graduate', 'post_graduate'] })
  education: string;

  @Prop()
  occupation: string;

  @Prop()
  familySize: number;

  @Prop({ default: false })
  hasInsurance: boolean;

  @Prop()
  insuranceDetails: InsuranceDetails;
}

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Patient {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId | any;

  @Prop({
    unique: true,
    sparse: true,
    trim: true,
    validate: {
      validator: function(v: string) {
        return /^\d{12}$/.test(v);
      },
      message: 'Aadhar number must be 12 digits'
    }
  })
  aadharNumber: string;

  @Prop({ unique: true, sparse: true, trim: true })
  healthId: string;

  @Prop()
  emergencyContact: EmergencyContact;

  @Prop()
  medicalHistory: MedicalHistory;

  @Prop()
  maternalHealth: MaternalHealth;

  @Prop([ChildHealth])
  childHealth: ChildHealth[];

  @Prop()
  familyPlanning: FamilyPlanning;

  @Prop()
  nutrition: Nutrition;

  @Prop()
  socioeconomic: Socioeconomic;

  @Prop({ type: Types.ObjectId, ref: 'HealthWorker' })
  assignedHealthWorker: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Hospital' })
  preferredHospital: Types.ObjectId;

  @Prop({ default: true })
  isActive: boolean;
}

export const PatientSchema = SchemaFactory.createForClass(Patient);

// Add indexes
PatientSchema.index({ aadharNumber: 1 });
PatientSchema.index({ healthId: 1 });
PatientSchema.index({ 'maternalHealth.isPregnant': 1 });

// Add virtual for age calculation
PatientSchema.virtual('age').get(function() {
  const populatedUser = this.user as any;
  if (populatedUser && populatedUser.dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(populatedUser.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
  return null;
});

// Add methods
PatientSchema.methods.needsFollowUp = function() {
  const now = new Date();
  return this.maternalHealth?.antenatalCare?.nextVisit && 
         this.maternalHealth.antenatalCare.nextVisit <= now;
};

PatientSchema.methods.getPregnancyStatus = function() {
  if (!this.maternalHealth?.isPregnant) {
    return 'not_pregnant';
  }
  
  const pregnancyWeek = this.maternalHealth.pregnancyDetails?.pregnancyWeek;
  if (!pregnancyWeek) return 'pregnant';
  
  if (pregnancyWeek < 13) return 'first_trimester';
  if (pregnancyWeek < 27) return 'second_trimester';
  return 'third_trimester';
};