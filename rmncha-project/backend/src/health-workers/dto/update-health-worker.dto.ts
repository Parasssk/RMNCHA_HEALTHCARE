import { PartialType } from '@nestjs/mapped-types';
import { CreateHealthWorkerDto } from './create-health-worker.dto';

export class UpdateHealthWorkerDto extends PartialType(CreateHealthWorkerDto) {}