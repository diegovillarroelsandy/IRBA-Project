import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/**
 * Configuración editable de la tienda. Es una sola fila (id = 1).
 */
@Entity('store_settings')
export class StoreSettings {
  @PrimaryColumn({ type: 'int', default: 1 })
  id!: number;

  // WhatsApp flotante
  @Column({ type: 'varchar', length: 20, nullable: true })
  whatsappNumber!: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  whatsappMessage!: string | null;

  // Pop-up de avisos y ofertas
  @Column({ type: 'boolean', default: false })
  popupEnabled!: boolean;

  @Column({ type: 'varchar', length: 120, nullable: true })
  popupTitle!: string | null;

  @Column({ type: 'text', nullable: true })
  popupText!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  popupImageUrl!: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  popupButtonText!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  popupButtonUrl!: string | null;

  @UpdateDateColumn()
  updatedAt!: Date;
}
