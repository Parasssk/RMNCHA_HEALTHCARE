import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Hospital, HospitalDocument } from './hospital.schema';
import { CreateHospitalDto } from './dto/create-hospital.dto';
import { UpdateHospitalDto } from './dto/update-hospital.dto';
import { Patient, PatientDocument } from '../patients/patient.schema';
import { Appointment, AppointmentDocument } from '../appointments/schemas/appointment.schema';

@Injectable()
export class HospitalsService {
  constructor(
    @InjectModel(Hospital.name) private hospitalModel: Model<HospitalDocument>,
    @InjectModel(Patient.name) private patientModel: Model<PatientDocument>,
    @InjectModel(Appointment.name) private appointmentModel: Model<AppointmentDocument>,
  ) {}

  async create(createHospitalDto: CreateHospitalDto): Promise<Hospital> {
    try {
      const createdHospital = new this.hospitalModel(createHospitalDto);
      return await createdHospital.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new BadRequestException('Hospital with this registration number already exists');
      }
      throw error;
    }
  }

  async findAll(filters: any = {}, page: number = 1, limit: number = 10): Promise<{
    hospitals: Hospital[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter = { isActive: true, ...filters };
    const skip = (page - 1) * limit;

    const [hospitals, total] = await Promise.all([
      this.hospitalModel
        .find(filter)
        .populate('adminUser', 'username profile.firstName profile.lastName')
        .skip(skip)
        .limit(limit)
        .sort({ name: 1 })
        .exec(),
      this.hospitalModel.countDocuments(filter).exec(),
    ]);

    return {
      hospitals,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Hospital> {
    const hospital = await this.hospitalModel
      .findById(id)
      .populate('adminUser', 'username profile.firstName profile.lastName')
      .exec();

    if (!hospital) {
      throw new NotFoundException('Hospital not found');
    }

    return hospital;
  }

  async update(id: string, updateHospitalDto: UpdateHospitalDto): Promise<Hospital> {
    const hospital = await this.hospitalModel
      .findByIdAndUpdate(id, updateHospitalDto, { new: true, runValidators: true })
      .populate('adminUser', 'username profile.firstName profile.lastName')
      .exec();

    if (!hospital) {
      throw new NotFoundException('Hospital not found');
    }

    return hospital;
  }

  async remove(id: string): Promise<void> {
    const hospital = await this.hospitalModel.findById(id).exec();
    
    if (!hospital) {
      throw new NotFoundException('Hospital not found');
    }

    // Soft delete by setting isActive to false
    await this.hospitalModel.findByIdAndUpdate(id, { isActive: false }).exec();
  }

  async getHospitalPatients(
    hospitalId: string,
    filters: any = {},
    page: number = 1,
    limit: number = 10
  ): Promise<{
    patients: Patient[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const hospital = await this.hospitalModel.findById(hospitalId).exec();
    if (!hospital) {
      throw new NotFoundException('Hospital not found');
    }

    const filter = {
      'medicalHistory.hospitalId': hospitalId,
      ...filters
    };

    const skip = (page - 1) * limit;

    const [patients, total] = await Promise.all([
      this.patientModel
        .find(filter)
        .populate('user', 'username profile.firstName profile.lastName profile.dateOfBirth profile.gender')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.patientModel.countDocuments(filter).exec(),
    ]);

    return {
      patients,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getHospitalAppointments(
    hospitalId: string,
    filters: any = {},
    page: number = 1,
    limit: number = 10
  ): Promise<{
    appointments: Appointment[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const hospital = await this.hospitalModel.findById(hospitalId).exec();
    if (!hospital) {
      throw new NotFoundException('Hospital not found');
    }

    const filter = {
      hospitalId: hospitalId,
      ...filters
    };

    const skip = (page - 1) * limit;

    const [appointments, total] = await Promise.all([
      this.appointmentModel
        .find(filter)
        .populate('patientId', 'aadharNumber healthId')
        .populate('patientId.user', 'profile.firstName profile.lastName')
        .populate('healthWorkerId', 'username profile.firstName profile.lastName')
        .skip(skip)
        .limit(limit)
        .sort({ appointmentDate: -1 })
        .exec(),
      this.appointmentModel.countDocuments(filter).exec(),
    ]);

    return {
      appointments,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getHospitalStats(hospitalId: string): Promise<any> {
    const hospital = await this.hospitalModel.findById(hospitalId).exec();
    if (!hospital) {
      throw new NotFoundException('Hospital not found');
    }

    const [patientCount, appointmentStats, recentAppointments] = await Promise.all([
      this.patientModel.countDocuments({ 'medicalHistory.hospitalId': hospitalId }).exec(),
      this.appointmentModel.aggregate([
        { $match: { hospitalId: hospitalId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]).exec(),
      this.appointmentModel
        .find({ hospitalId: hospitalId })
        .populate('patientId', 'aadharNumber healthId')
        .populate('patientId.user', 'profile.firstName profile.lastName')
        .sort({ appointmentDate: -1 })
        .limit(5)
        .exec()
    ]);

    const appointmentsByStatus = appointmentStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    return {
      hospital: {
        name: hospital.name,
        type: hospital.type,
        level: hospital.level,
        registrationNumber: hospital.registrationNumber
      },
      stats: {
        totalPatients: patientCount,
        totalAppointments: appointmentStats.reduce((sum, stat) => sum + stat.count, 0),
        appointmentsByStatus,
        capacity: hospital.capacity,
        staff: hospital.staff,
        facilities: hospital.facilities
      },
      recentAppointments
    };
  }

  async buildFilters(query: any): Promise<any> {
    const filters: any = {};

    if (query.type) filters.type = query.type;
    if (query.level) filters.level = query.level;
    if (query.district) filters['address.district'] = query.district;
    if (query.block) filters['address.block'] = query.block;
    if (query.facility) filters[`facilities.${query.facility}`] = true;
    if (query.service) filters['services.name'] = { $regex: query.service, $options: 'i' };

    return filters;
  }
}