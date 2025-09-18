// health-workers.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { HealthWorkersService } from './health-workers.service';
import { CreateHealthWorkerDto } from './dto/create-health-worker.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('health-workers')
@UseGuards(JwtAuthGuard)
export class HealthWorkersController {
  constructor(private readonly healthWorkersService: HealthWorkersService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin', 'hospital_admin', 'health_worker', 'patient')
  async findAll(@Query() query) {
    const result = await this.healthWorkersService.findAll(query);

    // Map each worker to {_id, name}
    const healthWorkersWithName = result.healthWorkers.map((hw: any) => {
      const profile = hw?.user?.profile;
      const name = profile
        ? `${profile.firstName} ${profile.lastName}`
        : hw?.user?.username || hw?.user?.email || 'Unnamed Health Worker';

      return {
        _id: hw._id,
        name,
      };
    });

    return {
      success: true,
      data: healthWorkersWithName,
      pagination: {
        total: result.pagination.totalItems,
        page: result.pagination.currentPage,
        limit: result.pagination.itemsPerPage,
        totalPages: result.pagination.totalPages,
      },
    };
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('admin', 'hospital_admin', 'health_worker', 'patient')
  async findOne(@Param('id') id: string) {
    const healthWorker = await this.healthWorkersService.findOne(id);
    if (!healthWorker) {
      throw new NotFoundException('Health worker not found');
    }

    const profile = (healthWorker as any)?.user?.profile;
    const name = profile
      ? `${profile.firstName} ${profile.lastName}`
      : (healthWorker as any)?.user?.username ||
        (healthWorker as any)?.user?.email ||
        'Unnamed Health Worker';

    return {
      success: true,
      data: {
        _id: (healthWorker as any)._id,
        name,
      },
    };
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin', 'hospital_admin')
  async create(@Body() createHealthWorkerDto: CreateHealthWorkerDto) {
    const healthWorker = await this.healthWorkersService.create(createHealthWorkerDto);
    
    const profile = (healthWorker as any)?.user?.profile;
    const name = profile
      ? `${profile.firstName} ${profile.lastName}`
      : (healthWorker as any)?.user?.username ||
        (healthWorker as any)?.user?.email ||
        'Unnamed Health Worker';

    return {
      success: true,
      message: 'Health worker created successfully',
      data: {
        _id: (healthWorker as any)._id,
        name,
        workerId: (healthWorker as any).workerId,
        type: (healthWorker as any).type,
      },
    };
  }
}