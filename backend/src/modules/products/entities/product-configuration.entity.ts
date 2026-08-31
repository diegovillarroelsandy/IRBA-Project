import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

import { Product } from './product.entity';
import { ProductConfigurationOption } from './product-configuration-option.entity';

@Entity('product_configurations')
export class ProductConfiguration {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  price!: number;

  @Column({
    default: true,
  })
  isActive!: boolean;

  @ManyToOne(() => Product, (product) => product.configurations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product!: Product;

  @OneToMany(
    () => ProductConfigurationOption,
    (option) => option.configuration,
    {
      cascade: true,
    },
  )
  options!: ProductConfigurationOption[];
}
