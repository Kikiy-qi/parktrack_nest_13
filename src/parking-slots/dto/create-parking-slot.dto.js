import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toInt = ({ value }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  const num = Number(value);
  return Number.isNaN(num) ? value : num;
};

export class CreateParkingSlotDto {
  @Transform(trim)
  @IsString({ message: 'Kode slot harus berupa teks.' })
  @IsNotEmpty({ message: 'Kode slot wajib diisi.' })
  @MaxLength(20, { message: 'Kode slot maksimal 20 karakter.' })
  kode_slot;

  @Transform(trim)
  @IsString({ message: 'Lokasi lantai harus berupa teks.' })
  @IsNotEmpty({ message: 'Lokasi lantai wajib diisi.' })
  @MaxLength(100, { message: 'Lokasi lantai maksimal 100 karakter.' })
  lantai;

  @Transform(trim)
  @IsIn(['Mobil', 'Motor'], {
    message: 'Tipe kendaraan harus Mobil atau Motor.',
  })
  tipe_kendaraan;

  @Transform(toInt)
  @IsInt({ message: 'Tarif per jam harus berupa angka.' })
  @Min(1000, { message: 'Tarif per jam minimal Rp 1.000.' })
  tarif_per_jam;

  @IsOptional()
  @Transform(trim)
  @IsIn(['Tersedia', 'Terisi', 'Booking'], {
    message: 'Status slot harus Tersedia, Terisi, atau Booking.',
  })
  status;
}
