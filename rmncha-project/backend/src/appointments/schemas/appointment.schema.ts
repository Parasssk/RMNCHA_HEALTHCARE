import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AppointmentDocument = Appointment & Document & {
  canBeCancelled(): boolean;
  reschedule(newDate: Date, newTime: string): Promise<AppointmentDocument>;
  markCompleted(): Promise<AppointmentDocument>;
};

@Schema()
export class VitalSigns {
  @Prop()
  bloodPressure?: string;

  @Prop()
  temperature?: number;

  @Prop()
  pulse?: number;

  @Prop()
  weight?: number;

  @Prop()
  height?: number;

  @Prop()
  bmi?: number;
}

@Schema()
export class Examination {
  @Prop()
  general?: string;

  @Prop()
  systemic?: string;

  @Prop()
  obstetric?: string;

  @Prop()
  notes?: string;
}

@Schema()
export class Diagnosis {
  @Prop()
  primary?: string;

  @Prop([String])
  secondary?: string[];

  @Prop()
  icd10Code?: string;
}

@Schema()
export class Medication {
  @Prop()
  name?: string;

  @Prop()
  dosage?: string;

  @Prop()
  frequency?: string;

  @Prop()
  duration?: string;

  @Prop()
  instructions?: string;
}

@Schema()
export class Procedure {
  @Prop()
  name?: string;

  @Prop()
  description?: string;

  @Prop()
  date?: Date;

  @Prop()
  notes?: string;
}

@Schema()
export class Treatment {
  @Prop([Medication])
  medications?: Medication[];

  @Prop([Procedure])
  procedures?: Procedure[];

  @Prop([String])
  recommendations?: string[];

  @Prop()
  followUpDate?: Date;

  @Prop()
  followUpType?: string;
}

@Schema()
export class LabTest {
  @Prop()
  name?: string;

  @Prop({ default: false })
  ordered?: boolean;

  @Prop()
  orderedDate?: Date;

  @Prop({ default: false })
  completed?: boolean;

  @Prop()
  completedDate?: Date;

  @Prop()
  results?: string;

  @Prop()
  normalRange?: string;

  @Prop()
  interpretation?: string;
}

@Schema()
export class Imaging {
  @Prop()
  type?: string;

  @Prop({ default: false })
  ordered?: boolean;

  @Prop()
  orderedDate?: Date;

  @Prop({ default: false })
  completed?: boolean;

  @Prop()
  completedDate?: Date;

  @Prop()
  findings?: string;

  @Prop()
  report?: string;
}

@Schema()
export class Doctor {
  @Prop()
  name?: string;

  @Prop()
  specialization?: string;

  @Prop()
  id?: string;
}

@Schema()
export class ReferredTo {
  @Prop({ type: Types.ObjectId, ref: 'Hospital' })
  hospital?: Types.ObjectId;

  @Prop()
  department?: string;

  @Prop()
  doctor?: string;
}

@Schema()
export class Referral {
  @Prop({ default: false })
  required?: boolean;

  @Prop()
  reason?: string;

  @Prop()
  referredTo?: ReferredTo;

  @Prop({ enum: ['routine', 'urgent', 'emergency'] })
  urgency?: string;

  @Prop()
  notes?: string;
}

@Schema()
export class Payment {
  @Prop()
  amount?: number;

  @Prop({ enum: ['cash', 'card', 'insurance', 'government_scheme', 'free'] })
  method?: string;

  @Prop({ enum: ['pending', 'paid', 'waived', 'refunded'] })
  status?: string;

  @Prop()
  transactionId?: string;

  @Prop()
  schemeApplied?: string;
}

@Schema()
export class Notes {
  @Prop()
  doctor?: string;

  @Prop()
  nurse?: string;

  @Prop()
  patient?: string;
}

@Schema()
export class FollowUp {
  @Prop({ default: false })
  required?: boolean;

  @Prop()
  date?: Date;

  @Prop()
  type?: string;

  @Prop()
  reason?: string;

  @Prop()
  instructions?: string;
}

@Schema()
export class Reminder {
  @Prop({ enum: ['sms', 'email', 'call', 'push_notification'] })
  type?: string;

  @Prop({ default: false })
  sent?: boolean;

  @Prop()
  sentAt?: Date;

  @Prop({ enum: ['delivered', 'failed', 'pending'] })
  status?: string;
}

@Schema({ timestamps: true })
export class Appointment {
  @Prop({ type: Types.ObjectId, ref: 'Patient', required: true })
  patient: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Hospital', required: true })
  hospital: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'HealthWorker' })
  healthWorker?: Types.ObjectId;

  @Prop()
  doctor?: Doctor;

  @Prop({
    enum: ['antenatal', 'postnatal', 'general', 'emergency', 'followup', 'immunization', 'family_planning'],
    required: true
  })
  type: string;

  @Prop({
    enum: ['routine', 'urgent', 'emergency'],
    default: 'routine'
  })
  category: string;

  @Prop({
    enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'],
    default: 'scheduled'
  })
  status: string;

  @Prop({ required: true })
  scheduledDate: Date;

  @Prop({ required: true })
  scheduledTime: string;

  @Prop()
  actualDate?: Date;

  @Prop()
  actualTime?: string;

  @Prop({ default: 30 })
  duration: number;

  @Prop({ required: true, trim: true })
  reason: string;

  @Prop([String])
  symptoms?: string[];

  @Prop()
  vitalSigns?: VitalSigns;

  @Prop()
  examination?: Examination;

  @Prop()
  diagnosis?: Diagnosis;

  @Prop()
  treatment?: Treatment;

  @Prop([LabTest])
  labTests?: LabTest[];

  @Prop([Imaging])
  imaging?: Imaging[];

  @Prop()
  referral?: Referral;

  @Prop()
  payment?: Payment;

  @Prop()
  notes?: Notes;

  @Prop()
  followUp?: FollowUp;

  @Prop([Reminder])
  reminders?: Reminder[];

  @Prop({ default: true })
  isActive: boolean;
}

export const AppointmentSchema = SchemaFactory.createForClass(Appointment);

// Add indexes
AppointmentSchema.index({ patient: 1, scheduledDate: 1 });
AppointmentSchema.index({ hospital: 1, scheduledDate: 1 });
AppointmentSchema.index({ healthWorker: 1, scheduledDate: 1 });
AppointmentSchema.index({ status: 1, scheduledDate: 1 });
AppointmentSchema.index({ type: 1, scheduledDate: 1 });

// Add virtual for isOverdue
AppointmentSchema.virtual('isOverdue').get(function() {
  if (this.status !== 'scheduled' && this.status !== 'confirmed') return false;
  const now = new Date();
  const scheduledDateTime = new Date(this.scheduledDate);
  const [hours, minutes] = this.scheduledTime.split(':');
  scheduledDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  
  return now > scheduledDateTime;
});

// Add methods
AppointmentSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const scheduledDateTime = new Date(this.scheduledDate);
  const [hours, minutes] = this.scheduledTime.split(':');
  scheduledDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  
  const twoHoursBefore = new Date(scheduledDateTime.getTime() - (2 * 60 * 60 * 1000));
  return now < twoHoursBefore && this.status === 'scheduled';
};

AppointmentSchema.methods.reschedule = function(newDate: Date, newTime: string) {
  if (this.status !== 'scheduled' && this.status !== 'confirmed') {
    throw new Error('Cannot reschedule completed or cancelled appointments');
  }
  
  this.scheduledDate = newDate;
  this.scheduledTime = newTime;
  this.status = 'scheduled';
  
  return this.save();
};

AppointmentSchema.methods.markCompleted = function() {
  this.status = 'completed';
  this.actualDate = new Date();
  this.actualTime = new Date().toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  return this.save();
};
