import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { HospitalsService } from './hospitals.service';
import { CreateHospitalDto } from './dto/create-hospital.dto';
import { UpdateHospitalDto } from './dto/update-hospital.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('hospitals')
export class HospitalsController {
  constructor(private readonly hospitalsService: HospitalsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'hospital_admin')
  create(@Body() createHospitalDto: CreateHospitalDto) {
    return this.hospitalsService.create(createHospitalDto);
  }

  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('type') type?: string,
    @Query('level') level?: string,
    @Query('district') district?: string,
    @Query('block') block?: string,
    @Query('facility') facility?: string,
    @Query('service') service?: string,
  ) {
    const filters = await this.hospitalsService.buildFilters({
      type,
      level,
      district,
      block,
      facility,
      service,
    });

    return this.hospitalsService.findAll(filters, page, limit);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.hospitalsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'hospital_admin')
  update(@Param('id') id: string, @Body() updateHospitalDto: UpdateHospitalDto) {
    return this.hospitalsService.update(id, updateHospitalDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.hospitalsService.remove(id);
  }

  @Get(':id/patients')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'hospital_admin', 'health_worker')
  async getHospitalPatients(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const filters: any = {};
    if (status) filters.status = status;
    if (search) {
      filters.$or = [
        { aadharNumber: { $regex: search, $options: 'i' } },
        { healthId: { $regex: search, $options: 'i' } },
        { 'user.profile.firstName': { $regex: search, $options: 'i' } },
        { 'user.profile.lastName': { $regex: search, $options: 'i' } },
      ];
    }

    return this.hospitalsService.getHospitalPatients(id, filters, page, limit);
  }

  @Get(':id/appointments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'hospital_admin', 'health_worker')
  async getHospitalAppointments(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('status') status?: string,
    @Query('date') date?: string,
    @Query('type') type?: string,
  ) {
    const filters: any = {};
    if (status) filters.status = status;
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      filters.appointmentDate = {
        $gte: startDate,
        $lt: endDate,
      };
    }
    if (type) filters.type = type;

    return this.hospitalsService.getHospitalAppointments(id, filters, page, limit);
  }

  @Get(':id/stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'hospital_admin')
  getHospitalStats(@Param('id') id: string) {
    return this.hospitalsService.getHospitalStats(id);
  }
}