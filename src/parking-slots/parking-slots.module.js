import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ParkingSlot } from './parking-slot.entity';
import { ParkingSlotsController } from './parking-slots.controller';
import { ParkingSlotsService } from './parking-slots.service';

@Module({
  imports: [TypeOrmModule.forFeature([ParkingSlot]), AuthModule],
  controllers: [ParkingSlotsController],
  providers: [ParkingSlotsService],
  exports: [TypeOrmModule],
})
export class ParkingSlotsModule {}
