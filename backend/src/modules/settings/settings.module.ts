import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StoreSettings } from './entities/store-settings.entity';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';

@Module({
  imports: [TypeOrmModule.forFeature([StoreSettings])],
  controllers: [SettingsController],
  providers: [SettingsService],
})
export class SettingsModule {}
