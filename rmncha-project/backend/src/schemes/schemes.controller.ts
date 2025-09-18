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
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { SchemesService } from './schemes.service';
import { CreateSchemeDto } from './dto/create-scheme.dto';
import { UpdateSchemeDto } from './dto/update-scheme.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('schemes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SchemesController {
  constructor(private readonly schemesService: SchemesService) {}

  @Post()
  @Roles('admin', 'hospital_admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createSchemeDto: CreateSchemeDto) {
    try {
      const scheme = await this.schemesService.create(createSchemeDto);
      return {
        success: true,
        message: 'Scheme created successfully',
        data: scheme,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get()
  @Roles('admin', 'hospital_admin', 'health_worker', 'user')
  async findAll(@Query() query: any) {
    try {
      const schemes = await this.schemesService.findAll(query);
      return {
        success: true,
        message: 'Schemes retrieved successfully',
        data: schemes,
        pagination: {
          page: parseInt(query.page) || 1,
          limit: parseInt(query.limit) || 10,
          total: schemes.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: [],
      };
    }
  }

  @Get('statistics')
  @Roles('admin', 'hospital_admin')
  async getStatistics() {
    try {
      const statistics = await this.schemesService.getSchemeStatistics();
      return {
        success: true,
        message: 'Scheme statistics retrieved successfully',
        data: statistics,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get('active')
  @Roles('admin', 'hospital_admin', 'health_worker', 'user')
  async getActiveSchemes() {
    try {
      const schemes = await this.schemesService.getActiveSchemes();
      return {
        success: true,
        message: 'Active schemes retrieved successfully',
        data: schemes,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: [],
      };
    }
  }

  @Get('search')
  @Roles('admin', 'hospital_admin', 'health_worker', 'user')
  async searchSchemes(@Query('q') searchTerm: string, @Query() filters: any) {
    try {
      const schemes = await this.schemesService.searchSchemes(searchTerm, filters);
      return {
        success: true,
        message: 'Search results retrieved successfully',
        data: schemes,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: [],
      };
    }
  }

  @Get('type/:type')
  @Roles('admin', 'hospital_admin', 'health_worker', 'user')
  async getSchemesByType(@Param('type') type: string) {
    try {
      const schemes = await this.schemesService.getSchemesByType(type);
      return {
        success: true,
        message: `Schemes of type '${type}' retrieved successfully`,
        data: schemes,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: [],
      };
    }
  }

  @Get('category/:category')
  @Roles('admin', 'hospital_admin', 'health_worker', 'user')
  async getSchemesByCategory(@Param('category') category: string) {
    try {
      const schemes = await this.schemesService.getSchemesByCategory(category);
      return {
        success: true,
        message: `Schemes of category '${category}' retrieved successfully`,
        data: schemes,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: [],
      };
    }
  }

  @Get('code/:code')
  @Roles('admin', 'hospital_admin', 'health_worker', 'user')
  async findByCode(@Param('code') code: string) {
    try {
      const scheme = await this.schemesService.findByCode(code);
      return {
        success: true,
        message: 'Scheme retrieved successfully',
        data: scheme,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Post(':id/check-eligibility')
  @Roles('admin', 'hospital_admin', 'health_worker', 'user')
  async checkEligibility(
    @Param('id') id: string,
    @Body() beneficiaryData: any,
  ) {
    try {
      const eligibility = await this.schemesService.checkEligibility(id, beneficiaryData);
      return {
        success: true,
        message: 'Eligibility check completed',
        data: eligibility,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Get(':id')
  @Roles('admin', 'hospital_admin', 'health_worker', 'user')
  async findOne(@Param('id') id: string) {
    try {
      const scheme = await this.schemesService.findOne(id);
      return {
        success: true,
        message: 'Scheme retrieved successfully',
        data: scheme,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Patch(':id')
  @Roles('admin', 'hospital_admin')
  async update(@Param('id') id: string, @Body() updateSchemeDto: UpdateSchemeDto) {
    try {
      const scheme = await this.schemesService.update(id, updateSchemeDto);
      return {
        success: true,
        message: 'Scheme updated successfully',
        data: scheme,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    try {
      await this.schemesService.remove(id);
      return {
        success: true,
        message: 'Scheme deleted successfully',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
  }
}