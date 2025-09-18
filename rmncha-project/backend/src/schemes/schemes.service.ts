import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Scheme, SchemeDocument } from './schemas/scheme.schema';
import { CreateSchemeDto } from './dto/create-scheme.dto';
import { UpdateSchemeDto } from './dto/update-scheme.dto';

@Injectable()
export class SchemesService {
  constructor(
    @InjectModel(Scheme.name) private schemeModel: Model<SchemeDocument>,
  ) {}

  async create(createSchemeDto: CreateSchemeDto): Promise<Scheme> {
    try {
      // Check if scheme with same code already exists
      const existingScheme = await this.schemeModel.findOne({ code: createSchemeDto.code });
      if (existingScheme) {
        throw new ConflictException('Scheme with this code already exists');
      }

      const createdScheme = new this.schemeModel({
        ...createSchemeDto,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return await createdScheme.save();
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to create scheme: ' + error.message);
    }
  }

  async findAll(query: any = {}): Promise<Scheme[]> {
    try {
      const {
        page = 1,
        limit = 10,
        type,
        category,
        status,
        isActive,
        search,
        district,
        state,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = query;

      const filter: any = {};

      // Apply filters
      if (type) filter.type = type;
      if (category) filter.category = category;
      if (status) filter['implementation.status'] = status;
      if (isActive !== undefined) filter.isActive = isActive === 'true';
      if (district) filter['coverage.districts'] = { $in: [district] };
      if (state) filter['coverage.states'] = { $in: [state] };

      // Apply search
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { code: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }

      const skip = (page - 1) * limit;
      const sortOptions: any = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

      return await this.schemeModel
        .find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('coverage.hospitals', 'name address')
        .populate('coverage.healthWorkers', 'name phone email')
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch schemes: ' + error.message);
    }
  }

  async findOne(id: string): Promise<Scheme> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException('Invalid scheme ID format');
      }

      const scheme = await this.schemeModel
        .findById(id)
        .populate('coverage.hospitals', 'name address contact')
        .populate('coverage.healthWorkers', 'name phone email designation')
        .exec();

      if (!scheme) {
        throw new NotFoundException('Scheme not found');
      }

      return scheme;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch scheme: ' + error.message);
    }
  }

  async findByCode(code: string): Promise<Scheme> {
    try {
      const scheme = await this.schemeModel
        .findOne({ code })
        .populate('coverage.hospitals', 'name address')
        .populate('coverage.healthWorkers', 'name phone email')
        .exec();

      if (!scheme) {
        throw new NotFoundException('Scheme not found');
      }

      return scheme;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch scheme: ' + error.message);
    }
  }

  async update(id: string, updateSchemeDto: UpdateSchemeDto): Promise<Scheme> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException('Invalid scheme ID format');
      }

      // Check if scheme exists
      const existingScheme = await this.schemeModel.findById(id);
      if (!existingScheme) {
        throw new NotFoundException('Scheme not found');
      }

      // Check if code is being updated and if it conflicts
      if (updateSchemeDto.code && updateSchemeDto.code !== existingScheme.code) {
        const codeConflict = await this.schemeModel.findOne({ 
          code: updateSchemeDto.code,
          _id: { $ne: id }
        });
        if (codeConflict) {
          throw new ConflictException('Scheme with this code already exists');
        }
      }

      const updatedScheme = await this.schemeModel
        .findByIdAndUpdate(
          id,
          { 
            ...updateSchemeDto,
            updatedAt: new Date()
          },
          { new: true, runValidators: true }
        )
        .populate('coverage.hospitals', 'name address')
        .populate('coverage.healthWorkers', 'name phone email')
        .exec();

      if (!updatedScheme) {
        throw new NotFoundException('Scheme not found');
      }

      return updatedScheme;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to update scheme: ' + error.message);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException('Invalid scheme ID format');
      }

      const result = await this.schemeModel.findByIdAndDelete(id).exec();
      if (!result) {
        throw new NotFoundException('Scheme not found');
      }
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete scheme: ' + error.message);
    }
  }

  async getSchemesByType(type: string): Promise<Scheme[]> {
    try {
      return await this.schemeModel
        .find({ type, isActive: true })
        .sort({ name: 1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch schemes by type: ' + error.message);
    }
  }

  async getSchemesByCategory(category: string): Promise<Scheme[]> {
    try {
      return await this.schemeModel
        .find({ category, isActive: true })
        .sort({ name: 1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch schemes by category: ' + error.message);
    }
  }

  async getActiveSchemes(): Promise<Scheme[]> {
    try {
      return await this.schemeModel
        .find({ 
          isActive: true,
          'implementation.status': 'active'
        })
        .sort({ name: 1 })
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to fetch active schemes: ' + error.message);
    }
  }

  async getSchemeStatistics(): Promise<any> {
    try {
      const totalSchemes = await this.schemeModel.countDocuments();
      const activeSchemes = await this.schemeModel.countDocuments({ 
        isActive: true,
        'implementation.status': 'active'
      });
      const inactiveSchemes = await this.schemeModel.countDocuments({ isActive: false });
      const plannedSchemes = await this.schemeModel.countDocuments({ 
        'implementation.status': 'planned'
      });
      const completedSchemes = await this.schemeModel.countDocuments({ 
        'implementation.status': 'completed'
      });

      const schemesByType = await this.schemeModel.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      const schemesByCategory = await this.schemeModel.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      const totalBudgetAllocated = await this.schemeModel.aggregate([
        { $group: { _id: null, total: { $sum: '$budget.allocated' } } }
      ]);

      const totalBudgetUtilized = await this.schemeModel.aggregate([
        { $group: { _id: null, total: { $sum: '$budget.utilized' } } }
      ]);

      return {
        totalSchemes,
        activeSchemes,
        inactiveSchemes,
        plannedSchemes,
        completedSchemes,
        schemesByType,
        schemesByCategory,
        budget: {
          allocated: totalBudgetAllocated[0]?.total || 0,
          utilized: totalBudgetUtilized[0]?.total || 0,
          utilizationRate: totalBudgetAllocated[0]?.total ? 
            ((totalBudgetUtilized[0]?.total || 0) / totalBudgetAllocated[0].total * 100).toFixed(2) : 0
        }
      };
    } catch (error) {
      throw new BadRequestException('Failed to fetch scheme statistics: ' + error.message);
    }
  }

  async searchSchemes(searchTerm: string, filters: any = {}): Promise<Scheme[]> {
    try {
      const query: any = {
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { code: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } },
          { objectives: { $elemMatch: { $regex: searchTerm, $options: 'i' } } }
        ]
      };

      // Apply additional filters
      if (filters.type) query.type = filters.type;
      if (filters.category) query.category = filters.category;
      if (filters.isActive !== undefined) query.isActive = filters.isActive;

      return await this.schemeModel
        .find(query)
        .sort({ name: 1 })
        .limit(20)
        .exec();
    } catch (error) {
      throw new BadRequestException('Failed to search schemes: ' + error.message);
    }
  }

  async checkEligibility(schemeId: string, beneficiaryData: any): Promise<{ eligible: boolean; reasons: string[] }> {
    try {
      if (!Types.ObjectId.isValid(schemeId)) {
        throw new BadRequestException('Invalid scheme ID format');
      }

      const scheme = await this.schemeModel.findById(schemeId);
      if (!scheme) {
        throw new NotFoundException('Scheme not found');
      }

      const reasons: string[] = [];
      let eligible = true;

      // Check age eligibility
      if (scheme.targetPopulation?.ageGroup) {
        const { min, max } = scheme.targetPopulation.ageGroup;
        if (min && beneficiaryData.age < min) {
          eligible = false;
          reasons.push(`Age must be at least ${min} years`);
        }
        if (max && beneficiaryData.age > max) {
          eligible = false;
          reasons.push(`Age must not exceed ${max} years`);
        }
      }

      // Check gender eligibility
      if (scheme.targetPopulation?.gender && scheme.targetPopulation.gender !== 'both') {
        if (beneficiaryData.gender !== scheme.targetPopulation.gender) {
          eligible = false;
          reasons.push(`This scheme is only for ${scheme.targetPopulation.gender} beneficiaries`);
        }
      }

      // Check income eligibility
      if (scheme.eligibility?.incomeLimit && beneficiaryData.income > scheme.eligibility.incomeLimit) {
        eligible = false;
        reasons.push(`Income must not exceed ${scheme.eligibility.incomeLimit}`);
      }

      // Check family size eligibility
      if (scheme.eligibility?.familySizeLimit && beneficiaryData.familySize > scheme.eligibility.familySizeLimit) {
        eligible = false;
        reasons.push(`Family size must not exceed ${scheme.eligibility.familySizeLimit}`);
      }

      return { eligible, reasons };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to check eligibility: ' + error.message);
    }
  }
}