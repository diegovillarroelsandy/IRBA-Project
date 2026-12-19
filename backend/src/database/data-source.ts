import 'dotenv/config';
import { DataSource } from 'typeorm';

import { databaseOptions } from './database.config';

// Usado por la CLI de TypeORM (npm run migration:*).
export default new DataSource(databaseOptions());
