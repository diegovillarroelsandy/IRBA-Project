import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { StoreSettings } from './entities/store-settings.entity';
import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto';

const SETTINGS_ID = 1;

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(StoreSettings)
    private readonly repo: Repository<StoreSettings>,
  ) {}

  async get(): Promise<StoreSettings> {
    const existing = await this.repo.findOne({ where: { id: SETTINGS_ID } });

    if (existing) return existing;

    return this.repo.save(this.repo.create({ id: SETTINGS_ID }));
  }

  async update(dto: UpdateStoreSettingsDto): Promise<StoreSettings> {
    const settings = await this.get();

    // Normaliza: textos vacíos se guardan como null.
    const normalized = Object.fromEntries(
      Object.entries(dto).map(([key, value]) => [
        key,
        typeof value === 'string' ? value.trim() || null : value,
      ]),
    ) as UpdateStoreSettingsDto;

    const next = this.repo.merge(settings, normalized);

    if (
      next.popupEnabled &&
      !next.popupTitle &&
      !next.popupText &&
      !next.popupImageUrl
    ) {
      throw new BadRequestException(
        'Para activar el pop-up agrega al menos un título, un texto o una imagen',
      );
    }

    if (!!next.popupButtonText !== !!next.popupButtonUrl) {
      throw new BadRequestException(
        'El botón del pop-up necesita tanto el texto como el enlace',
      );
    }

    return this.repo.save(next);
  }
}
