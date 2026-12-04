"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { toast } from "sonner";

import type { CartItem } from "@/types/cart";
import { API_URL, applyDiscount } from "@/lib/format";

interface StoreProductResponse {
  product: {
    id: number;
    name: string;
    price: number | string;
    stock: number;
    imageUrl: string | null;
    discountPercent?: number;
  };
}

interface StoreConfiguration {
  id: number;
  price: number | string;
  isActive: boolean;
}

/**
 * Compara el carrito guardado con los datos actuales del backend.
 * Devuelve el carrito corregido y los avisos para el usuario, o null si
 * no se pudo consultar el servidor (en ese caso no se toca nada).
 */
async function revalidateCart(
  items: CartItem[],
): Promise<{ items: CartItem[]; notices: string[] } | null> {
  const productIds = [...new Set(items.map((item) => item.productId))];
  const needsConfigs = new Set(
    items
      .filter((item) => item.configurationId !== null)
      .map((i) => i.productId),
  );

  try {
    const entries = await Promise.all(
      productIds.map(async (id) => {
        const res = await fetch(`${API_URL}/store/products/${id}`, {
          cache: "no-store",
        });
        if (res.status === 404) return [id, null, []] as const;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const { product } = (await res.json()) as StoreProductResponse;

        let configurations: StoreConfiguration[] = [];
        if (needsConfigs.has(id)) {
          const configRes = await fetch(
            `${API_URL}/products/${id}/configurations`,
            { cache: "no-store" },
          );
          if (!configRes.ok) throw new Error(`HTTP ${configRes.status}`);
          configurations = await configRes.json();
        }

        return [id, product, configurations] as const;
      }),
    );

    const byId = new Map(
      entries.map(([id, product, configs]) => [id, { product, configs }]),
    );
    const notices: string[] = [];
    const next: CartItem[] = [];

    for (const item of items) {
      const data = byId.get(item.productId);
      const product = data?.product;

      if (!product) {
        notices.push(
          `"${item.productName}" ya no está disponible y se quitó del carrito.`,
        );
        continue;
      }

      if (product.stock <= 0) {
        notices.push(`"${product.name}" se agotó y se quitó del carrito.`);
        continue;
      }

      let unitPrice = Number(product.price);

      if (item.configurationId !== null) {
        const configuration = data.configs.find(
          (config) => config.id === item.configurationId,
        );

        if (!configuration || !configuration.isActive) {
          notices.push(
            `La configuración elegida de "${product.name}" ya no está disponible y se quitó del carrito.`,
          );
          continue;
        }

        unitPrice = Number(configuration.price);
      }

      unitPrice = applyDiscount(unitPrice, product.discountPercent ?? 0);

      if (unitPrice !== item.unitPrice) {
        notices.push(`El precio de "${product.name}" se actualizó.`);
      }

      const quantity = Math.min(item.quantity, product.stock);

      if (quantity < item.quantity) {
        notices.push(
          `Solo quedan ${product.stock} unidades de "${product.name}"; ajustamos la cantidad.`,
        );
      }

      next.push({
        ...item,
        productName: product.name,
        imageUrl: product.imageUrl ?? item.imageUrl,
        unitPrice,
        stock: product.stock,
        quantity,
      });
    }

    return { items: next, notices };
  } catch (error) {
    console.error("No se pudo validar el carrito:", error);
    return null;
  }
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  total: number;
  hydrated: boolean;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "key">) => boolean;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => boolean;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const itemsRef = useRef<CartItem[]>([]);

  const updateItems = useCallback((nextItems: CartItem[]) => {
    itemsRef.current = nextItems;
    setItems(nextItems);
  }, []);

  const openCart = useCallback(() => {
    setCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setCartOpen(false);
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("irba-cart");

      if (savedCart) {
        const parsed: CartItem[] = JSON.parse(savedCart);
        itemsRef.current = parsed;
        setItems(parsed);
      }
    } catch (error) {
      console.error("Error cargando el carrito:", error);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem("irba-cart", JSON.stringify(items));
    }
  }, [items, hydrated]);

  // Al cargar, corrige precios y stock guardados con los datos del servidor.
  useEffect(() => {
    if (!hydrated || itemsRef.current.length === 0) return;

    let cancelled = false;

    const snapshot = itemsRef.current;

    revalidateCart(snapshot).then((result) => {
      if (cancelled || !result) return;

      // Respeta lo que el usuario haya cambiado mientras se consultaba:
      // solo se aplican correcciones a los artículos que siguen en el carrito.
      const corrected = new Map(result.items.map((item) => [item.key, item]));
      const checkedKeys = new Set(result.items.map((item) => item.key));
      const removedKeys = new Set(
        snapshot.map((item) => item.key).filter((key) => !checkedKeys.has(key)),
      );

      updateItems(
        itemsRef.current
          .filter((item) => !removedKeys.has(item.key))
          .map((item) => {
            const fresh = corrected.get(item.key);
            return fresh
              ? { ...fresh, quantity: Math.min(item.quantity, fresh.stock) }
              : item;
          }),
      );

      for (const notice of result.notices) toast.warning(notice);
    });

    return () => {
      cancelled = true;
    };
  }, [hydrated, updateItems]);

  const addItem = useCallback(
    (item: Omit<CartItem, "key">) => {
      const key = `${item.productId}:${item.colorId ?? "none"}:${item.configurationId ?? "base"}`;
      const currentItems = itemsRef.current;
      const existing = currentItems.find((entry) => entry.key === key);

      const nextQuantity = existing
        ? existing.quantity + item.quantity
        : item.quantity;

      if (nextQuantity > item.stock) {
        return false;
      }

      if (existing) {
        updateItems(
          currentItems.map((entry) =>
            entry.key === key ? { ...entry, quantity: nextQuantity } : entry,
          ),
        );
      } else {
        updateItems([...currentItems, { ...item, key }]);
      }

      setCartOpen(true);
      return true;
    },
    [updateItems],
  );

  const removeItem = useCallback(
    (key: string) => {
      updateItems(itemsRef.current.filter((item) => item.key !== key));
    },
    [updateItems],
  );

  const updateQuantity = useCallback(
    (key: string, quantity: number) => {
      const item = itemsRef.current.find((entry) => entry.key === key);

      if (
        !item ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > item.stock
      ) {
        return false;
      }

      updateItems(
        itemsRef.current.map((entry) =>
          entry.key === key ? { ...entry, quantity } : entry,
        ),
      );

      return true;
    },
    [updateItems],
  );

  const clearCart = useCallback(() => {
    updateItems([]);
  }, [updateItems]);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      total,
      hydrated,
      cartOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      itemCount,
      total,
      hydrated,
      cartOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider");
  }

  return context;
}
