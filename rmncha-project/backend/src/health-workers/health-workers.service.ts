import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HealthWorker, HealthWorkerDocument } from './schemas/health-worker.schema';
import { CreateHealthWorkerDto } from './dto/create-health-worker.dto';
import { UpdateHealthWorkerDto } from './dto/update-health-worker.dto';

@Injectable()
export class HealthWorkersService {
  constructor(
    @InjectModel(HealthWorker.name) private healthWorkerModel: Model<HealthWorkerDocument>,
  ) {}

  async create(createHealthWorkerDto: CreateHealthWorkerDto): Promise<HealthWorker> {
    // Check if worker ID already exists
    const existingWorker = await this.healthWorkerModel.findOne({
      workerId: createHealthWorkerDto.workerId,
    });

    if (existingWorker) {
      throw new ConflictException('Worker ID already exists');
    }

    const createdHealthWorker = new this.healthWorkerModel({
      ...createHealthWorkerDto,
      isActive: true
    });
    const savedWorker = await createdHealthWorker.save();
    
    return this.findOne(savedWorker._id as string);
  }

  async findAll(query: any = {}): Promise<{
    healthWorkers: HealthWorker[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      itemsPerPage: number;
    };
  }> {
    const {
      page = 1,
      limit = 10,
      type,
      district,
      block,
      status,
      hospital,
      search,
    } = query;

    // Build filter object
    const filter: any = { isActive: true };
    
    if (type) filter.type = type;
    if (district) filter['workArea.district'] = new RegExp(district, 'i');
    if (block) filter['workArea.block'] = new RegExp(block, 'i');
    if (status) filter['employment.status'] = status;
    if (hospital) filter.assignedHospital = hospital;
    
    if (search) {
      filter.$or = [
        { workerId: new RegExp(search, 'i') },
        { designation: new RegExp(search, 'i') },
        { 'workArea.district': new RegExp(search, 'i') },
        { 'workArea.block': new RegExp(search, 'i') },
      ];
    }

    // Calculate skip value for pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get health workers with population
    const healthWorkers = await this.healthWorkerModel
      .find(filter)
      .populate('user', 'username email profile')
      .populate('assignedHospital', 'name address contact')
      .populate('supervisor', 'workerId designation')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .exec();

    // Get total count for pagination
    const total = await this.healthWorkerModel.countDocuments(filter);

    return {
      healthWorkers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    };
  }

  async findOne(id: string): Promise<HealthWorker> {
    const healthWorker = await this.healthWorkerModel
      .findById(id)
      .populate('user', 'username email profile')
      .populate('assignedHospital', 'name address contact')
      .populate('supervisor', 'workerId designation user')
      .populate('subordinates', 'workerId designation user')
      .populate('assignedPatients.patient', 'aadharNumber healthId user')
      .exec();

    if (!healthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    return healthWorker;
  }

  async findByWorkerId(workerId: string): Promise<HealthWorker> {
    const healthWorker = await this.healthWorkerModel
      .findOne({ workerId, isActive: true })
      .populate('user', 'username email profile')
      .populate('assignedHospital', 'name address contact')
      .exec();

    if (!healthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    return healthWorker;
  }

  async update(id: string, updateHealthWorkerDto: UpdateHealthWorkerDto): Promise<HealthWorker> {
    // If updating workerId, check for conflicts
    if (updateHealthWorkerDto.workerId) {
      const existingWorker = await this.healthWorkerModel.findOne({
        workerId: updateHealthWorkerDto.workerId,
        _id: { $ne: id },
      });

      if (existingWorker) {
        throw new ConflictException('Worker ID already exists');
      }
    }

    const updatedHealthWorker = await this.healthWorkerModel
      .findByIdAndUpdate(id, updateHealthWorkerDto, { new: true })
      .populate('user', 'username email profile')
      .populate('assignedHospital', 'name address contact')
      .exec();

    if (!updatedHealthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    return updatedHealthWorker;
  }

  async remove(id: string): Promise<HealthWorker> {
    const healthWorker = await this.healthWorkerModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true },
    );

    if (!healthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    return healthWorker;
  }

  async assignPatient(workerId: string, patientId: string, notes?: string): Promise<HealthWorker> {
    const healthWorker = await this.healthWorkerModel.findById(workerId);
    
    if (!healthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    // Check if patient is already assigned
    const existingAssignment = healthWorker.assignedPatients.find(
      (ap) => ap.patient.toString() === patientId && ap.status === 'active'
    );

    if (existingAssignment) {
      throw new ConflictException('Patient is already assigned to this health worker');
    }

    healthWorker.assignedPatients.push({
      patient: patientId as any,
      assignedDate: new Date(),
      status: 'active',
      notes: notes || '',
    });

    await healthWorker.save();
    return this.findOne(workerId);
  }

  async unassignPatient(workerId: string, patientId: string): Promise<HealthWorker> {
    const healthWorker = await this.healthWorkerModel.findById(workerId);
    
    if (!healthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    const assignmentIndex = healthWorker.assignedPatients.findIndex(
      (ap) => ap.patient.toString() === patientId && ap.status === 'active'
    );

    if (assignmentIndex === -1) {
      throw new NotFoundException('Patient assignment not found');
    }

    healthWorker.assignedPatients[assignmentIndex].status = 'transferred';
    await healthWorker.save();
    
    return this.findOne(workerId);
  }

  async updatePerformance(id: string, performanceData: any): Promise<HealthWorker> {
    const healthWorker = await this.healthWorkerModel.findByIdAndUpdate(
      id,
      {
        $set: {
          'performance.patientsServed': performanceData.patientsServed,
          'performance.homeVisits': performanceData.homeVisits,
          'performance.immunizationsGiven': performanceData.immunizationsGiven,
          'performance.deliveriesAttended': performanceData.deliveriesAttended,
          'performance.healthEducationSessions': performanceData.healthEducationSessions,
          'performance.lastUpdated': new Date(),
        },
      },
      { new: true }
    );

    if (!healthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    return this.findOne(id);
  }

  async getPerformanceStats(id: string): Promise<any> {
    const healthWorker = await this.healthWorkerModel.findById(id).select('performance');
    
    if (!healthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    return healthWorker.performance;
  }

  async getWorkAreaStats(district?: string, block?: string): Promise<any> {
    const matchStage: any = { isActive: true };
    
    if (district) matchStage['workArea.district'] = district;
    if (block) matchStage['workArea.block'] = block;

    const stats = await this.healthWorkerModel.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            district: '$workArea.district',
            block: '$workArea.block',
            type: '$type',
          },
          count: { $sum: 1 },
          totalPatientsServed: { $sum: '$performance.patientsServed' },
          totalHomeVisits: { $sum: '$performance.homeVisits' },
        },
      },
      { $sort: { '_id.district': 1, '_id.block': 1, '_id.type': 1 } },
    ]);

    return stats;
  }
}