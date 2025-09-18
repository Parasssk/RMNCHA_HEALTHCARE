// patients.controller.ts
import {
  Controller,
  Get,
  Query,
  Param,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { PatientsService } from './patients.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin', 'hospital_admin', 'health_worker', 'patient')
  async findAll(@Query() query) {
    const result = await this.patientsService.findAll(query);

    // Transform patients -> each has { _id, name }
    const patientsWithName = result.patients.map((p: any) => ({
      _id: p._id,
      name: p.user?.profile
        ? `${p.user.profile.firstName} ${p.user.profile.lastName}`
        : p.user?.username || p.user?.email || 'Unnamed Patient',
    }));

    return {
      success: true,
      data: patientsWithName,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit),
      },
    };
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('admin', 'hospital_admin', 'health_worker', 'patient')
  async findOne(@Param('id') id: string) {
    const patient = await this.patientsService.findOne(id);
    if (!patient) throw new NotFoundException('Patient not found');

    return {
      success: true,
      data: {
        _id: (patient as any)._id,
        name: patient.user?.profile
          ? `${patient.user.profile.firstName} ${patient.user.profile.lastName}`
          : patient.user?.username || patient.user?.email || 'Unnamed Patient',
      },
    };
  }
}