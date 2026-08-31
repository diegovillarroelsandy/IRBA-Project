import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

import { Product } from './product.entity';
import { ProductColorImage } from './product-color-image.entity';

@Entity('product_colors')
export class ProductColor {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @ManyToOne(() => Product, (product) => product.colors, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product!: Product;

  @OneToMany(() => ProductColorImage, (image) => image.color, {
    cascade: true,
  })
  images!: ProductColorImage[];
}
