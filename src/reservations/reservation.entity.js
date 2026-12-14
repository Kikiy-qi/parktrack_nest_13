import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ParkingSlot } from '../parking-slots/parking-slot.entity';
import { User } from '../users/user.entity';

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'int' })
  parking_slot_id;

  @Column({ type: 'int' })
  user_id;

  @Column({ type: 'varchar', length: 255 })
  nama_pengemudi;

  @Column({ type: 'varchar', length: 30 })
  nomor_telepon;

  @Column({ type: 'varchar', length: 20 })
  plat_nomor;

  @Column({ type: 'varchar', length: 20 })
  jenis_kendaraan;

  @Column({ type: 'varchar', length: 50 })
  metode_pembayaran;

  @Column({ type: 'int' })
  total_biaya;

  @Column({ type: 'varchar', length: 20, default: 'Aktif' })
  status;

  @Column({ type: 'datetime', nullable: true })
  waktu_masuk;

  @Column({ type: 'varchar', length: 255, nullable: true })
  file_bukti;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nama_berkas;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @ManyToOne(() => ParkingSlot, (slot) => slot.reservations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parking_slot_id' })
  parking_slot;

  @ManyToOne(() => User, (user) => user.reservations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user;
}
