import {
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

// Los campos de texto aceptan null para "vaciar" el valor.
export class UpdateStoreSettingsDto {
  @IsOptional()
  @Matches(/^\d{8,15}$/, {
    message:
      'El número de WhatsApp debe tener solo dígitos, con código de país (ej. 59170000000)',
  })
  whatsappNumber?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  whatsappMessage?: string | null;

  @IsOptional()
  @IsBoolean()
  popupEnabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  popupTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  popupText?: string | null;

  @IsOptional()
  @Matches(/^https:\/\//, { message: 'La imagen debe ser una URL https' })
  @MaxLength(500)
  popupImageUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  popupButtonText?: string | null;

  @IsOptional()
  @Matches(/^(\/(?!\/)|https?:\/\/)/, {
    message:
      'El enlace del botón debe ser una ruta de la tienda (ej. /offers) o una URL http(s)',
  })
  @MaxLength(500)
  popupButtonUrl?: string | null;
}
