import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Category } from '../../categories/entity/category.entity';
import { ProductColor } from './product-color.entity';
import { ProductConfiguration } from './product-configuration.entity';
import { ProductOption } from './product-option.entity';
@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ type: 'decimal' })
  price!: number;

  @Column({ type: 'int', default: 0 })
  stock!: number;

  @Column({ type: 'boolean', default: false })
  isFeatured!: boolean;

  @Column({ type: 'boolean', default: false })
  isOnSale!: boolean;

  // Porcentaje de descuento (0-90). Se aplica solo si isOnSale es true.
  @Column({ type: 'int', default: 0 })
  discountPercent!: number;

  @Column({ type: 'varchar', nullable: true })
  imageUrl!: string;

  @ManyToOne(() => Category, { nullable: true })
  category!: Category;

  @OneToMany(() => ProductColor, (color) => color.product, {
    cascade: true,
  })
  colors!: ProductColor[];

  @OneToMany(
    () => ProductConfiguration,
    (configuration) => configuration.product,
    {
      cascade: true,
    },
  )
  configurations!: ProductConfiguration[];

  @OneToMany(() => ProductOption, (option) => option.product, {
    cascade: true,
  })
  options!: ProductOption[];
}
