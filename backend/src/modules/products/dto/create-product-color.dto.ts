import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProductColorDto {
  @IsString()
  @IsNotEmpty()
  name!: string;
}
