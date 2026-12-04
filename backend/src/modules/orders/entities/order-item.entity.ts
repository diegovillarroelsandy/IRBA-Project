import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  JoinColumn,
} from 'typeorm';

import { Order } from './order.entity';
import { Product } from 'src/modules/products/entities/product.entity';
import { ProductColor } from 'src/modules/products/entities/product-color.entity';
import { ProductConfiguration } from 'src/modules/products/entities/product-configuration.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Order, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  order!: Order;

  @ManyToOne(() => Product)
  product!: Product;

  @ManyToOne(() => ProductConfiguration, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'configuration_id' })
  configuration?: ProductConfiguration | null;

  @ManyToOne(() => ProductColor, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'color_id' })
  color?: ProductColor | null;

  @Column()
  productName!: string;

  @Column({ type: 'varchar', nullable: true })
  colorName?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  configurationSnapshot?:
    | {
        option: string;
        value: string;
      }[]
    | null;

  @Column({ type: 'int' })
  quantity!: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  unitPrice!: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  subtotal!: number;
}
