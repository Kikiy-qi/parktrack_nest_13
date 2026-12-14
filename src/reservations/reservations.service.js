import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { ParkingSlot } from '../parking-slots/parking-slot.entity';
import { Reservation } from './reservation.entity';
import { deleteStoredFile } from './upload.config';

@Injectable()
@Dependencies(
  getRepositoryToken(Reservation),
  getRepositoryToken(ParkingSlot),
  ConfigService,
)
export class ReservationsService {
  constructor(reservationsRepository, parkingSlotsRepository, config) {
    this.reservationsRepository = reservationsRepository;
    this.parkingSlotsRepository = parkingSlotsRepository;
    this.config = config;
  }

  toResponse(reservation) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: reservation.id,
      parking_slot_id: reservation.parking_slot_id,
      user_id: reservation.user_id,
      nama_pengemudi: reservation.nama_pengemudi,
      nomor_telepon: reservation.nomor_telepon,
      plat_nomor: reservation.plat_nomor,
      jenis_kendaraan: reservation.jenis_kendaraan,
      metode_pembayaran: reservation.metode_pembayaran,
      total_biaya: reservation.total_biaya,
      status: reservation.status,
      waktu_masuk: reservation.waktu_masuk,
      nama_berkas: reservation.nama_berkas,
      file_bukti_url: reservation.file_bukti
        ? `${appUrl}/api/reservations/${reservation.id}/bukti`
        : null,
      created_at: reservation.created_at,
      updated_at: reservation.updated_at,
      parking_slot: reservation.parking_slot ?? null,
      user: reservation.user
        ? {
            id: reservation.user.id,
            name: reservation.user.name,
            email: reservation.user.email,
          }
        : null,
    };
  }

  async ensureSlotExists(parkingSlotId) {
    const slot = await this.parkingSlotsRepository.findOne({
      where: { id: Number(parkingSlotId) },
    });
    if (!slot) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: { parking_slot_id: ['Slot parkir tidak ditemukan.'] },
      });
    }
  }

  async findEntity(id) {
    const reservation = await this.reservationsRepository.findOne({
      where: { id: Number(id) },
      relations: { parking_slot: true, user: true },
    });
    if (!reservation) {
      throw new NotFoundException('Reservasi tidak ditemukan');
    }
    return reservation;
  }

  async findOwnedReservation(id, userId) {
    const reservation = await this.findEntity(id);
    if (Number(reservation.user_id) !== Number(userId)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk mengubah reservasi ini',
      );
    }
    return reservation;
  }

  async findAll() {
    const reservations = await this.reservationsRepository.find({
      relations: { parking_slot: true, user: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return reservations.map((item) => this.toResponse(item));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, userId, file) {
    try {
      await this.ensureSlotExists(data.parking_slot_id);
    } catch (error) {
      deleteStoredFile(file?.path);
      throw error;
    }

    const reservation = await this.reservationsRepository.save(
      this.reservationsRepository.create({
        parking_slot_id: Number(data.parking_slot_id),
        user_id: Number(userId),
        nama_pengemudi: data.nama_pengemudi,
        nomor_telepon: data.nomor_telepon,
        plat_nomor: String(data.plat_nomor).toUpperCase(),
        jenis_kendaraan: data.jenis_kendaraan,
        metode_pembayaran: data.metode_pembayaran,
        total_biaya: Number(data.total_biaya),
        status: data.status ?? 'Aktif',
        waktu_masuk: data.waktu_masuk ? new Date(data.waktu_masuk) : null,
        file_bukti: file ? file.path : null,
        nama_berkas: file ? file.originalname : null,
      }),
    );
    return this.findOne(reservation.id);
  }

  async update(id, data, userId, file) {
    let reservation;
    try {
      reservation = await this.findOwnedReservation(id, userId);
      if (data.parking_slot_id !== undefined) {
        await this.ensureSlotExists(data.parking_slot_id);
        reservation.parking_slot_id = Number(data.parking_slot_id);
      }
    } catch (error) {
      deleteStoredFile(file?.path);
      throw error;
    }

    if (data.nama_pengemudi !== undefined) {
      reservation.nama_pengemudi = data.nama_pengemudi;
    }
    if (data.nomor_telepon !== undefined) {
      reservation.nomor_telepon = data.nomor_telepon;
    }
    if (data.plat_nomor !== undefined) {
      reservation.plat_nomor = String(data.plat_nomor).toUpperCase();
    }
    if (data.jenis_kendaraan !== undefined) {
      reservation.jenis_kendaraan = data.jenis_kendaraan;
    }
    if (data.metode_pembayaran !== undefined) {
      reservation.metode_pembayaran = data.metode_pembayaran;
    }
    if (data.total_biaya !== undefined) {
      reservation.total_biaya = Number(data.total_biaya);
    }
    if (data.status !== undefined) {
      reservation.status = data.status;
    }
    if (data.waktu_masuk !== undefined) {
      reservation.waktu_masuk = data.waktu_masuk
        ? new Date(data.waktu_masuk)
        : null;
    }

    if (file) {
      deleteStoredFile(reservation.file_bukti);
      reservation.file_bukti = file.path;
      reservation.nama_berkas = file.originalname;
    } else if (['1', 'true', true].includes(data.remove_file)) {
      deleteStoredFile(reservation.file_bukti);
      reservation.file_bukti = null;
      reservation.nama_berkas = null;
    }

    await this.reservationsRepository.save(reservation);
    return this.findOne(reservation.id);
  }

  async remove(id, userId) {
    const reservation = await this.findOwnedReservation(id, userId);
    deleteStoredFile(reservation.file_bukti);
    await this.reservationsRepository.remove(reservation);
    return { message: 'Reservasi berhasil dihapus' };
  }

  async findBukti(id) {
    const reservation = await this.findEntity(id);
    if (!reservation.file_bukti || !existsSync(reservation.file_bukti)) {
      throw new NotFoundException('Berkas bukti reservasi tidak ditemukan');
    }
    return reservation;
  }
}
