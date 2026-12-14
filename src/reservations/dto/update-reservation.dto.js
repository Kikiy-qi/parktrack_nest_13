import { Transform } from 'class-transformer';
import {
  IsDateString,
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
const toIsoDateTime = ({ value }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  return typeof value === 'string' ? value.trim().replace(' ', 'T') : value;
};

export class UpdateReservationDto {
  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'ID slot parkir harus berupa angka.' })
  parking_slot_id;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Nama pengemudi harus berupa teks.' })
  @IsNotEmpty({ message: 'Nama pengemudi wajib diisi.' })
  @MaxLength(255, { message: 'Nama pengemudi maksimal 255 karakter.' })
  nama_pengemudi;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Nomor telepon harus berupa teks.' })
  @IsNotEmpty({ message: 'Nomor telepon wajib diisi.' })
  @MaxLength(30, { message: 'Nomor telepon maksimal 30 karakter.' })
  nomor_telepon;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Plat nomor harus berupa teks.' })
  @IsNotEmpty({ message: 'Plat nomor wajib diisi.' })
  @MaxLength(20, { message: 'Plat nomor maksimal 20 karakter.' })
  plat_nomor;

  @IsOptional()
  @Transform(trim)
  @IsIn(['Mobil', 'Motor'], {
    message: 'Jenis kendaraan harus Mobil atau Motor.',
  })
  jenis_kendaraan;

  @IsOptional()
  @Transform(trim)
  @IsIn(['QRIS', 'E-Wallet', 'Virtual Account', 'Tunai'], {
    message:
      'Metode pembayaran harus QRIS, E-Wallet, Virtual Account, atau Tunai.',
  })
  metode_pembayaran;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Total biaya harus berupa angka.' })
  @Min(1000, { message: 'Total biaya minimal Rp 1.000.' })
  total_biaya;

  @IsOptional()
  @Transform(trim)
  @IsIn(['Aktif', 'Selesai', 'Dibatalkan'], {
    message: 'Status reservasi harus Aktif, Selesai, atau Dibatalkan.',
  })
  status;

  @IsOptional()
  @Transform(toIsoDateTime)
  @IsDateString({}, { message: 'Format waktu masuk tidak valid.' })
  waktu_masuk;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  @IsOptional()
  @IsIn(['0', '1', 'true', 'false', true, false])
  remove_file;
}
