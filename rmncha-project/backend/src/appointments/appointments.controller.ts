import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  Req, 
  UseGuards, 
  Patch, 
} from '@nestjs/common'; 
import { AppointmentsService } from './appointments.service'; 
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'; 
import { RolesGuard } from '../auth/guards/roles.guard'; 
import { Roles } from '../auth/decorators/roles.decorator'; 
import { UpdateAppointmentDto } from './dto/update-appointment.dto'; 

@Controller('appointments') 
@UseGuards(JwtAuthGuard, RolesGuard) 
export class AppointmentsController { 
  constructor(private readonly appointmentsService: AppointmentsService) {} 

  @Post() 
  @Roles('admin', 'hospital_admin', 'health_worker', 'patient') 
  async create(@Body() createAppointmentDto: any, @Req() req: any) { 
    const appointment = await this.appointmentsService.create( 
      createAppointmentDto, 
      req.user, 
    ); 
    return { 
      success: true, 
      message: 'Appointment created successfully', 
      appointment, 
    }; 
  } 

  @Get() 
  @Roles('admin', 'hospital_admin') 
  async findAll(@Query() query: any) { 
    const result = await this.appointmentsService.findAll(query); 
    return { 
      success: true, 
      data: result.appointments, 
      pagination: result.pagination 
    }; 
  } 

  @Get('my-appointments') 
  @Roles('admin', 'hospital_admin', 'health_worker', 'patient') 
  async findMyAppointments(@Req() req: any, @Query() query: any) { 
    const result = await this.appointmentsService.findUserAppointments(req.user, query); 
    return { 
      success: true, 
      data: result.appointments, 
      pagination: result.pagination 
    }; 
  } 

  @Get(':id') 
  @Roles('admin', 'hospital_admin', 'health_worker', 'patient') 
  async findOne(@Param('id') id: string) { 
    const appointment = await this.appointmentsService.findOne(id); 
    return { 
      success: true, 
      data: appointment, 
    }; 
  } 

  @Patch(':id') 
  @Roles('admin', 'hospital_admin', 'health_worker') 
  async update(@Param('id') id: string, @Body() updateAppointmentDto: UpdateAppointmentDto, @Req() req: any) { 
    const appointment = await this.appointmentsService.update(id, updateAppointmentDto, req.user); 
    return { 
      success: true, 
      message: 'Appointment updated successfully', 
      data: appointment, 
    }; 
  } 
}
