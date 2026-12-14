import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { resolve } from 'node:path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationsService } from './reservations.service';
import { reservationFileOptions, validateBuktiSize } from './upload.config';

@Controller('reservations')
@Dependencies(ReservationsService)
export class ReservationsController {
  constructor(reservationsService) {
    this.reservationsService = reservationsService;
  }

  @Get(':id/bukti')
  @Bind(Param('id'), Res())
  async showBukti(id, response) {
    const reservation = await this.reservationsService.findBukti(id);
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(reservation.nama_berkas || 'bukti')}"`,
    );
    return response.sendFile(resolve(reservation.file_bukti));
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.reservationsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Param('id'))
  findOne(id) {
    return this.reservationsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file_bukti', reservationFileOptions))
  @Bind(Req(), Body(validationPipe(CreateReservationDto)), UploadedFile())
  create(request, body, file) {
    validateBuktiSize(file);
    return this.reservationsService.create(body, request.user.sub, file);
  }

  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file_bukti', reservationFileOptions))
  @Bind(
    Req(),
    Param('id'),
    Body(validationPipe(UpdateReservationDto)),
    UploadedFile(),
  )
  updateFromForm(request, id, body, file) {
    validateBuktiSize(file);
    return this.reservationsService.update(id, body, request.user.sub, file);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file_bukti', reservationFileOptions))
  @Bind(
    Req(),
    Param('id'),
    Body(validationPipe(UpdateReservationDto)),
    UploadedFile(),
  )
  update(request, id, body, file) {
    validateBuktiSize(file);
    return this.reservationsService.update(id, body, request.user.sub, file);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Req(), Param('id'))
  remove(request, id) {
    return this.reservationsService.remove(id, request.user.sub);
  }
}
