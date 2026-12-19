import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StoreController } from './store.controller';
import { StoreService } from './store.service';

import { Product } from '../products/entities/product.entity';
import { Category } from '../categories/entity/category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Category])],
  controllers: [StoreController],
  providers: [StoreService],
})
export class StoreModule {}
