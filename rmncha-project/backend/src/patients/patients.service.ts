import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Patient, PatientDocument } from './patient.schema';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
  constructor(
    @InjectModel(Patient.name) private patientModel: Model<PatientDocument>,
  ) {}

  async create(createPatientDto: CreatePatientDto): Promise<Patient> {
    try {
      // Check if patient with same Aadhar number already exists
      if (createPatientDto.aadharNumber) {
        const existingPatient = await this.patientModel.findOne({
          aadharNumber: createPatientDto.aadharNumber
        });
        if (existingPatient) {
          throw new ConflictException('Patient with this Aadhar number already exists');
        }
      }

      // Check if patient with same Health ID already exists
      if (createPatientDto.healthId) {
        const existingPatient = await this.patientModel.findOne({
          healthId: createPatientDto.healthId
        });
        if (existingPatient) {
          throw new ConflictException('Patient with this Health ID already exists');
        }
      }

      const createdPatient = new this.patientModel(createPatientDto);
      return await createdPatient.save();
    } catch (error) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new ConflictException(`Patient with this ${field} already exists`);
      }
      throw error;
    }
  }

  async findAll(query: any = {}): Promise<{ patients: Patient[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 10,
      status,
      pregnant,
      district,
      block,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = query;

    const filter: any = {};

    // Status filter
    if (status) {
      filter.isActive = status === 'active';
    }

    // Pregnancy filter
    if (pregnant !== undefined) {
      filter['maternalHealth.isPregnant'] = pregnant === 'true';
    }

    // Location filters
    if (district) {
      filter['user.profile.address.district'] = new RegExp(district, 'i');
    }
    if (block) {
      filter['user.profile.address.block'] = new RegExp(block, 'i');
    }

    // Search filter
    if (search) {
      filter.$or = [
        { 'user.profile.firstName': new RegExp(search, 'i') },
        { 'user.profile.lastName': new RegExp(search, 'i') },
        { 'user.profile.phone': new RegExp(search, 'i') },
        { aadharNumber: new RegExp(search, 'i') },
        { healthId: new RegExp(search, 'i') }
      ];
    }

    const skip = (page - 1) * limit;
    const sort: any = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const [patients, total] = await Promise.all([
      this.patientModel
        .find(filter)
        .populate('user', 'username email profile')
        .populate('assignedHealthWorker', 'user')
        .populate('preferredHospital', 'name address')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .exec(),
      this.patientModel.countDocuments(filter)
    ]);

    return {
      patients,
      total,
      page: parseInt(page),
      limit: parseInt(limit)
    };
  }

  async findOne(id: string): Promise<Patient> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid patient ID');
    }

    const patient = await this.patientModel
      .findById(id)
      .populate('user', 'name phone email dateOfBirth gender address')
      .populate('assignedHealthWorker', 'user')
      .populate('preferredHospital', 'name address phone')
      .exec();

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return patient;
  }

  async findByUserId(userId: string): Promise<Patient | null> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    return await this.patientModel
      .findOne({ user: userId })
      .populate('user', 'name phone email dateOfBirth gender address')
      .populate('assignedHealthWorker', 'user')
      .populate('preferredHospital', 'name address phone')
      .exec();
  }

  async update(id: string, updatePatientDto: UpdatePatientDto): Promise<Patient> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid patient ID');
    }

    try {
      // Check for conflicts with Aadhar number
      if (updatePatientDto.aadharNumber) {
        const existingPatient = await this.patientModel.findOne({
          aadharNumber: updatePatientDto.aadharNumber,
          _id: { $ne: id }
        });
        if (existingPatient) {
          throw new ConflictException('Patient with this Aadhar number already exists');
        }
      }

      // Check for conflicts with Health ID
      if (updatePatientDto.healthId) {
        const existingPatient = await this.patientModel.findOne({
          healthId: updatePatientDto.healthId,
          _id: { $ne: id }
        });
        if (existingPatient) {
          throw new ConflictException('Patient with this Health ID already exists');
        }
      }

      const updatedPatient = await this.patientModel
        .findByIdAndUpdate(id, updatePatientDto, { new: true, runValidators: true })
        .populate('user', 'name phone email dateOfBirth gender address')
        .populate('assignedHealthWorker', 'user')
        .populate('preferredHospital', 'name address phone')
        .exec();

      if (!updatedPatient) {
        throw new NotFoundException('Patient not found');
      }

      return updatedPatient;
    } catch (error) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new ConflictException(`Patient with this ${field} already exists`);
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid patient ID');
    }

    const result = await this.patientModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Patient not found');
    }
  }

  async assignHealthWorker(patientId: string, healthWorkerId: string): Promise<Patient> {
    if (!Types.ObjectId.isValid(patientId) || !Types.ObjectId.isValid(healthWorkerId)) {
      throw new BadRequestException('Invalid patient or health worker ID');
    }

    const updatedPatient = await this.patientModel
      .findByIdAndUpdate(
        patientId,
        { assignedHealthWorker: healthWorkerId },
        { new: true, runValidators: true }
      )
      .populate('user', 'name phone email dateOfBirth gender address')
      .populate('assignedHealthWorker', 'user')
      .populate('preferredHospital', 'name address phone')
      .exec();

    if (!updatedPatient) {
      throw new NotFoundException('Patient not found');
    }

    return updatedPatient;
  }

  async getHealthSummary(id: string): Promise<any> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid patient ID');
    }

    const patient = await this.patientModel
      .findById(id)
      .populate('user', 'name dateOfBirth gender')
      .exec();

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Calculate age
    const populatedUser = patient.user as any;
    const age = populatedUser?.dateOfBirth ? 
      Math.floor((Date.now() - new Date(populatedUser.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : null;

    // Get pregnancy status
    const pregnancyStatus = (patient as any).getPregnancyStatus();

    // Check if follow-up is needed
    const needsFollowUp = (patient as any).needsFollowUp();

    // Get recent medical history
    const recentMedications = patient.medicalHistory?.medications?.filter(med => 
      !med.endDate || new Date(med.endDate) > new Date()
    ) || [];

    // Get immunization status for children
    const childrenImmunizationStatus = patient.childHealth?.map(child => ({
      name: child.name,
      age: child.dateOfBirth ? 
        Math.floor((Date.now() - new Date(child.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : null,
      pendingImmunizations: child.immunization?.filter(imm => imm.status === 'pending').length || 0,
      overdueImmunizations: child.immunization?.filter(imm => imm.status === 'overdue').length || 0
    })) || [];

    return {
      patient: {
        id: patient._id,
        name: populatedUser?.name,
        age,
        gender: populatedUser?.gender,
        bloodGroup: patient.medicalHistory?.bloodGroup,
        aadharNumber: patient.aadharNumber,
        healthId: patient.healthId
      },
      pregnancyStatus,
      needsFollowUp,
      medicalHistory: {
        allergies: patient.medicalHistory?.allergies || [],
        chronicConditions: patient.medicalHistory?.chronicConditions || [],
        currentMedications: recentMedications,
        previousSurgeries: patient.medicalHistory?.previousSurgeries || []
      },
      maternalHealth: patient.maternalHealth?.isPregnant ? {
        pregnancyWeek: patient.maternalHealth.pregnancyDetails?.pregnancyWeek,
        highRisk: patient.maternalHealth.pregnancyDetails?.highRisk,
        nextAntenatalVisit: patient.maternalHealth.antenatalCare?.nextVisit,
        riskFactors: patient.maternalHealth.pregnancyDetails?.riskFactors || []
      } : null,
      childrenHealth: childrenImmunizationStatus,
      nutrition: {
        bmi: patient.nutrition?.bmi,
        anemia: patient.nutrition?.anemia,
        lastAssessment: patient.nutrition?.lastNutritionAssessment
      },
      familyPlanning: patient.familyPlanning ? {
        method: patient.familyPlanning.method,
        followUpDate: patient.familyPlanning.followUp
      } : null
    };
  }

  async getPatientsByHealthWorker(healthWorkerId: string, query: any = {}): Promise<{ patients: Patient[]; total: number }> {
    if (!Types.ObjectId.isValid(healthWorkerId)) {
      throw new BadRequestException('Invalid health worker ID');
    }

    const { page = 1, limit = 10, status } = query;
    const filter: any = { assignedHealthWorker: healthWorkerId };

    if (status) {
      filter.isActive = status === 'active';
    }

    const skip = (page - 1) * limit;

    const [patients, total] = await Promise.all([
      this.patientModel
        .find(filter)
        .populate('user', 'name phone email dateOfBirth gender address')
        .populate('preferredHospital', 'name address')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .exec(),
      this.patientModel.countDocuments(filter)
    ]);

    return { patients, total };
  }

  async getPregnantPatients(query: any = {}): Promise<{ patients: Patient[]; total: number }> {
    const { page = 1, limit = 10, district, block } = query;
    const filter: any = { 'maternalHealth.isPregnant': true, isActive: true };

    if (district) {
      filter['user.address.district'] = new RegExp(district, 'i');
    }
    if (block) {
      filter['user.address.block'] = new RegExp(block, 'i');
    }

    const skip = (page - 1) * limit;

    const [patients, total] = await Promise.all([
      this.patientModel
        .find(filter)
        .populate('user', 'name phone email dateOfBirth gender address')
        .populate('assignedHealthWorker', 'user')
        .populate('preferredHospital', 'name address')
        .sort({ 'maternalHealth.pregnancyDetails.edd': 1 })
        .skip(skip)
        .limit(parseInt(limit))
        .exec(),
      this.patientModel.countDocuments(filter)
    ]);

    return { patients, total };
  }
}