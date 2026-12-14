import {
  Dependencies,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Not } from 'typeorm';
import { ParkingSlot } from './parking-slot.entity';

@Injectable()
@Dependencies(getRepositoryToken(ParkingSlot))
export class ParkingSlotsService {
  constructor(parkingSlotsRepository) {
    this.parkingSlotsRepository = parkingSlotsRepository;
  }

  async ensureUniqueKodeSlot(kodeSlot, ignoreId) {
    const where = ignoreId
      ? { kode_slot: kodeSlot, id: Not(Number(ignoreId)) }
      : { kode_slot: kodeSlot };
    const existing = await this.parkingSlotsRepository.findOne({ where });
    if (existing) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: { kode_slot: ['Kode slot ini sudah terdaftar.'] },
      });
    }
  }

  async findEntity(id) {
    const slot = await this.parkingSlotsRepository.findOne({
      where: { id: Number(id) },
    });
    if (!slot) {
      throw new NotFoundException('Slot parkir tidak ditemukan');
    }
    return slot;
  }

  async findAll(search, status) {
    const keyword = typeof search === 'string' ? search.trim() : '';
    const statusFilter = typeof status === 'string' ? status.trim() : '';

    const qb = this.parkingSlotsRepository.createQueryBuilder('slot');

    if (keyword !== '') {
      qb.andWhere(
        '(slot.kode_slot LIKE :keyword OR slot.lantai LIKE :keyword OR slot.tipe_kendaraan LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    if (statusFilter !== '') {
      qb.andWhere('slot.status = :statusFilter', { statusFilter });
    }

    qb.orderBy('slot.created_at', 'DESC').addOrderBy('slot.id', 'DESC');
    return qb.getMany();
  }

  findOne(id) {
    return this.findEntity(id);
  }

  async create(data) {
    await this.ensureUniqueKodeSlot(data.kode_slot);

    const slot = this.parkingSlotsRepository.create({
      kode_slot: data.kode_slot,
      lantai: data.lantai,
      tipe_kendaraan: data.tipe_kendaraan,
      tarif_per_jam: Number(data.tarif_per_jam),
      status: data.status ?? 'Tersedia',
    });
    return this.parkingSlotsRepository.save(slot);
  }

  async update(id, data) {
    const slot = await this.findEntity(id);

    if (data.kode_slot !== undefined) {
      await this.ensureUniqueKodeSlot(data.kode_slot, id);
      slot.kode_slot = data.kode_slot;
    }
    if (data.lantai !== undefined) slot.lantai = data.lantai;
    if (data.tipe_kendaraan !== undefined) {
      slot.tipe_kendaraan = data.tipe_kendaraan;
    }
    if (data.tarif_per_jam !== undefined) {
      slot.tarif_per_jam = Number(data.tarif_per_jam);
    }
    if (data.status !== undefined) slot.status = data.status;

    return this.parkingSlotsRepository.save(slot);
  }

  async remove(id) {
    const slot = await this.findEntity(id);
    await this.parkingSlotsRepository.remove(slot);
    return { message: 'Slot parkir berhasil dihapus' };
  }
}
