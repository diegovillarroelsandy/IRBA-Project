import { join } from 'path';
import type { DataSourceOptions } from 'typeorm';

/**
 * Conexión a PostgreSQL. Se usa en la app (app.module) y en la CLI de
 * migraciones (data-source.ts).
 *
 * - En producción (Neon, Supabase, etc.) basta con DATABASE_URL.
 * - En local se pueden seguir usando DB_HOST, DB_PORT, DB_USERNAME...
 */
export function databaseOptions(
  env: Record<string, string | undefined> = process.env,
): DataSourceOptions {
  const connection = env.DATABASE_URL
    ? { url: env.DATABASE_URL }
    : {
        host: env.DB_HOST,
        port: Number(env.DB_PORT ?? 5432),
        username: env.DB_USERNAME,
        password: env.DB_PASSWORD,
        database: env.DB_DATABASE,
      };

  return {
    type: 'postgres',
    ...connection,
    // La estructura de la base se cambia SOLO con migraciones.
    synchronize: false,
    entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
    migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
    // En servidores serverless (Vercel) conviene un pool chico.
    extra: { max: Number(env.DB_POOL_MAX ?? 5) },
  };
}
