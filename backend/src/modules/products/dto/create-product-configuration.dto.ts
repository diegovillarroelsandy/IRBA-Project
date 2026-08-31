import { IsArray, IsInt, IsNumber, ArrayMinSize } from 'class-validator';

export class CreateProductConfigurationDto {
  @IsNumber()
  price!: number;

  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  optionValueIds!: number[];
}
