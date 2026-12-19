import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';

import { Product } from '../products/entities/product.entity';
import { Customer } from '../customers/entity/customer.entity';
import { StockMovement } from '../stock/entities/stock-movement.entity';
import { ProductConfiguration } from '../products/entities/product-configuration.entity';
import { ProductColor } from '../products/entities/product-color.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      OrderItem,
      Customer,
      Product,
      ProductColor,
      ProductConfiguration,
      StockMovement,
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
