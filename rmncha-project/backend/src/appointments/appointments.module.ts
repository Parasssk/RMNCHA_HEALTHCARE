import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Appointment, AppointmentSchema } from './schemas/appointment.schema';
import { Patient, PatientSchema } from '../patients/patient.schema';
import { HealthWorker, HealthWorkerSchema } from '../health-workers/schemas/health-worker.schema';
import { Hospital, HospitalSchema } from '../hospitals/hospital.schema';
import { AuthModule } from '../auth/auth.module';
import { AppointmentsController } from './appointments.controller';
import { AppointmentsService } from './appointments.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Appointment.name, schema: AppointmentSchema },
      { name: Patient.name, schema: PatientSchema },
      { name: HealthWorker.name, schema: HealthWorkerSchema },
      { name: Hospital.name, schema: HospitalSchema }
    ]),
    AuthModule
  ],
  controllers: [AppointmentsController],
  providers: [AppointmentsService],
  exports: [AppointmentsService]
})
export class AppointmentsModule {}
