import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Appointment, AppointmentDocument } from './schemas/appointment.schema';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectModel(Appointment.name)
    private appointmentModel: Model<AppointmentDocument>,
  ) {}

  async create(createAppointmentDto: any, user: any) {
    const appointment = new this.appointmentModel({
      ...createAppointmentDto,
      patient: createAppointmentDto.patient,
      healthWorker:
        user.role === 'health_worker'
          ? user.userId
          : createAppointmentDto.healthWorker,
      status: 'scheduled',
      createdBy: user.userId,
      isActive: true,
    });

    return await appointment.save();
  }

  async findAll(query: any) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;

    const filter = { isActive: true };

    const appointments = await this.appointmentModel
      .find(filter)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'username email profile' },
      })
      .populate({
        path: 'healthWorker',
        populate: { path: 'user', select: 'username email profile' },
      })
      .populate('hospital')
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    const totalItems = await this.appointmentModel.countDocuments(filter);

    return {
      appointments,
      pagination: {
        totalItems,
        currentPage: page,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalItems / limit),
      },
    };
  }

  async findUserAppointments(user: any, query: any) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;

    const filter: any = { isActive: true };

    if (user.role === 'patient') {
      filter.patient = user.userId;
    } else if (user.role === 'health_worker') {
      filter.healthWorker = user.userId;
    } else if (user.role === 'admin' || user.role === 'hospital_admin') {
      // admins see all → no extra filter
    }

    const appointments = await this.appointmentModel
      .find(filter)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'username email profile' },
      })
      .populate({
        path: 'healthWorker',
        populate: { path: 'user', select: 'username email profile' },
      })
      .populate('hospital')
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    const totalItems = await this.appointmentModel.countDocuments(filter);

    return {
      appointments,
      pagination: {
        totalItems,
        currentPage: page,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalItems / limit),
      },
    };
  }

  async findOne(id: string) {
    const appointment = await this.appointmentModel
      .findById(id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'username email profile' },
      })
      .populate({
        path: 'healthWorker',
        populate: { path: 'user', select: 'username email profile' },
      })
      .populate('hospital');

    if (!appointment) throw new NotFoundException('Appointment not found');
    return appointment;
  }

  async update(id: string, updateAppointmentDto: UpdateAppointmentDto, user: any) {
    const appointment = await this.appointmentModel.findById(id);
    
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    // Check permissions
    if (user.role === 'health_worker' && appointment.healthWorker && appointment.healthWorker.toString() !== user.userId) {
      throw new ForbiddenException('You can only update your own appointments');
    }

    // Update the appointment
    const updatedAppointment = await this.appointmentModel
      .findByIdAndUpdate(id, updateAppointmentDto, { new: true })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'username email profile' },
      })
      .populate({
        path: 'healthWorker',
        populate: { path: 'user', select: 'username email profile' },
      })
      .populate('hospital');

    return updatedAppointment;
  }
}
