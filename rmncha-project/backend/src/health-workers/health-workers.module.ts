import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HealthWorkersService } from './health-workers.service';
import { HealthWorkersController } from './health-workers.controller';
import { HealthWorker, HealthWorkerSchema } from './schemas/health-worker.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: HealthWorker.name, schema: HealthWorkerSchema },
    ]),
  ],
  controllers: [HealthWorkersController],
  providers: [HealthWorkersService],
  exports: [HealthWorkersService],
})
export class HealthWorkersModule {}