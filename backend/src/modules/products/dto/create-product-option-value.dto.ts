import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProductOptionValueDto {
  @IsString()
  @IsNotEmpty()
  value!: string;
}
