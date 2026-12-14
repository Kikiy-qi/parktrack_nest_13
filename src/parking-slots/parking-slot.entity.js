import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Reservation } from '../reservations/reservation.entity';

@Entity('parking_slots')
export class ParkingSlot {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 20, unique: true })
  kode_slot;

  @Column({ type: 'varchar', length: 100 })
  lantai;

  @Column({ type: 'varchar', length: 20 })
  tipe_kendaraan;

  @Column({ type: 'int' })
  tarif_per_jam;

  @Column({ type: 'varchar', length: 20, default: 'Tersedia' })
  status;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @OneToMany(() => Reservation, (reservation) => reservation.parking_slot)
  reservations;
}
