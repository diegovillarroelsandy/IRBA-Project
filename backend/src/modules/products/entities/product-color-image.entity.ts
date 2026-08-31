import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { ProductColor } from './product-color.entity';

@Entity('product_color_images')
export class ProductColorImage {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  imageUrl!: string;

  @ManyToOne(() => ProductColor, (color) => color.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'color_id' })
  color!: ProductColor;
}
