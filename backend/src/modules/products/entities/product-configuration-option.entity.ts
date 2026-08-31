import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';

import { ProductConfiguration } from './product-configuration.entity';
import { ProductOption } from './product-option.entity';
import { ProductOptionValue } from './product-option-value.entity';

@Entity('product_configuration_options')
export class ProductConfigurationOption {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(
    () => ProductConfiguration,
    (configuration) => configuration.options,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ name: 'configuration_id' })
  configuration!: ProductConfiguration;

  @ManyToOne(() => ProductOption, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'option_id' })
  option!: ProductOption;

  @ManyToOne(() => ProductOptionValue, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'option_value_id' })
  optionValue!: ProductOptionValue;
}
