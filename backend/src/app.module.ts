import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { databaseOptions } from './database/database.config';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProductsModule } from './modules/products/products.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { StockModule } from './modules/stock/stock.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { CustomersModule } from './modules/customers/customers.module';
import { OrdersModule } from './modules/orders/orders.module';
import { StoreModule } from './modules/store/store.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { SettingsModule } from './modules/settings/settings.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        ...databaseOptions(),
        // En la app las entidades se registran solas (autoLoadEntities) y las
        // migraciones se corren aparte con la CLI, no al arrancar. Así no se
        // buscan archivos por ruta (en Vercel el código va empaquetado).
        entities: [],
        migrations: [],
        autoLoadEntities: true,
      }),
    }),

    UsersModule,

    AuthModule,

    ProductsModule,

    CategoriesModule,

    StockModule,

    UploadsModule,

    CustomersModule,

    OrdersModule,

    StoreModule,

    DashboardModule,

    SettingsModule,
  ],
})
export class AppModule {}
