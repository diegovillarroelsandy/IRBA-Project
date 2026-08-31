import { IsNumber, IsOptional } from 'class-validator';

export class UpdateProductConfigurationDto {
  @IsOptional()
  @IsNumber()
  price?: number;
}
