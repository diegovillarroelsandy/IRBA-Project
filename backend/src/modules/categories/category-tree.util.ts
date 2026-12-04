import { Repository } from 'typeorm';

import { Category } from './entity/category.entity';

/**
 * Devuelve el id de la categoría junto con los de todas sus subcategorías
 * (a cualquier nivel), para que filtrar por "Oficina" incluya "Escritorios".
 */
export async function getCategoryWithDescendantIds(
  categoryRepo: Repository<Category>,
  categoryId: number,
): Promise<number[]> {
  const categories = await categoryRepo.find({
    select: { id: true, parent: { id: true } },
    relations: { parent: true },
  });

  const childrenByParent = new Map<number, number[]>();
  for (const category of categories) {
    const parentId = category.parent?.id;
    if (parentId == null) continue;
    const list = childrenByParent.get(parentId) ?? [];
    list.push(category.id);
    childrenByParent.set(parentId, list);
  }

  const result = new Set<number>([categoryId]);
  const pending = [categoryId];

  while (pending.length > 0) {
    const current = pending.pop()!;
    for (const childId of childrenByParent.get(current) ?? []) {
      // El Set evita ciclos si alguna categoría quedó mal configurada.
      if (!result.has(childId)) {
        result.add(childId);
        pending.push(childId);
      }
    }
  }

  return [...result];
}
