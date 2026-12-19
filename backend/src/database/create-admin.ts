import * as bcrypt from 'bcrypt';

import dataSource from './data-source';
import { User } from '../modules/users/entities/user.entity';
import { Role } from '../modules/users/enums/role.enum';

/**
 * Crea (o reactiva y cambia la contraseña de) un usuario administrador.
 * Sirve para tener el primer acceso al panel en una base nueva.
 *
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_NAME=... npm run admin:create
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  const name = process.env.ADMIN_NAME?.trim() || 'Administrador';

  if (!email || !email.includes('@')) {
    throw new Error('Falta ADMIN_EMAIL (correo del administrador).');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres.');
  }

  await dataSource.initialize();
  try {
    const users = dataSource.getRepository(User);
    const existing = await users.findOneBy({ email });
    const user = existing ?? users.create({ email, name });

    user.password = await bcrypt.hash(password, 10);
    user.role = Role.ADMIN;
    user.isActive = true;
    await users.save(user);

    console.log(
      existing ? `Admin actualizado: ${email}` : `Admin creado: ${email}`,
    );
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
