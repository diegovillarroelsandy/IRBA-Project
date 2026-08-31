import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Category } from '../categories/entity/category.entity';
import { ProductColor } from './entities/product-color.entity';
import { ProductColorImage } from './entities/product-color-image.entity';
import { ProductConfiguration } from './entities/product-configuration.entity';
import { ProductConfigurationOption } from './entities/product-configuration-option.entity';
import { ProductOption } from './entities/product-option.entity';
import { ProductOptionValue } from './entities/product-option-value.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      Category,
      ProductColor,
      ProductColorImage,
      ProductConfiguration,
      ProductConfigurationOption,
      ProductOption,
      ProductOptionValue,
    ]),
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
