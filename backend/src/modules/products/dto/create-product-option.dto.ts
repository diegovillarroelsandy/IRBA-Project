import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProductOptionDto {
  @IsString()
  @IsNotEmpty()
  name!: string;
}
