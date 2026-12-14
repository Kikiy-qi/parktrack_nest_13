import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreateParkingSlotDto } from './dto/create-parking-slot.dto';
import { UpdateParkingSlotDto } from './dto/update-parking-slot.dto';
import { ParkingSlotsService } from './parking-slots.service';

@Controller('parking-slots')
@Dependencies(ParkingSlotsService)
export class ParkingSlotsController {
  constructor(parkingSlotsService) {
    this.parkingSlotsService = parkingSlotsService;
  }

  @Get()
  @Bind(Query('search'), Query('status'))
  findAll(search, status) {
    return this.parkingSlotsService.findAll(search, status);
  }

  @Get(':id')
  @Bind(Param('id'))
  findOne(id) {
    return this.parkingSlotsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @Bind(Body(validationPipe(CreateParkingSlotDto)))
  create(body) {
    return this.parkingSlotsService.create(body);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Param('id'), Body(validationPipe(UpdateParkingSlotDto)))
  update(id, body) {
    return this.parkingSlotsService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Param('id'))
  remove(id) {
    return this.parkingSlotsService.remove(id);
  }
}
