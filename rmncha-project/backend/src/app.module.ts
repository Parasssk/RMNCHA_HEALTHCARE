import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { PatientsModule } from './patients/patients.module';
import { HospitalsModule } from './hospitals/hospitals.module';
import { HealthWorkersModule } from './health-workers/health-workers.module';
import { SchemesModule } from './schemes/schemes.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/rmncha'),
    UsersModule,
    AuthModule,
    AppointmentsModule,
    PatientsModule,
    HospitalsModule,
    HealthWorkersModule,
    SchemesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
