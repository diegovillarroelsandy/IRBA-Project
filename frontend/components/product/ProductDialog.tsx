"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "../ui/textarea";
import { Checkbox } from "../ui/checkbox";

interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  name: string;
  setName: (value: string) => void;

  description: string;
  setDescription: (value: string) => void;

  price: string;
  setPrice: (value: string) => void;

  stock: string;
  setStock: (value: string) => void;

  categoryId: string;
  setCategoryId: (value: string) => void;

  categories: any[];

  isFeatured: boolean;
  setIsFeatured: (value: boolean) => void;

  isOnSale: boolean;
  setIsOnSale: (value: boolean) => void;

  discountPercent: string;
  setDiscountPercent: (value: string) => void;

  setFile: (file: File | null) => void;

  uploading: boolean;

  editingProduct: any;

  createProduct: () => void;
  updateProduct: () => void;
}

export default function ProductDialog({
  open,
  onOpenChange,

  name,
  setName,

  description,
  setDescription,

  price,
  setPrice,

  stock,
  setStock,

  categoryId,
  setCategoryId,

  categories,

  isFeatured,
  setIsFeatured,

  isOnSale,
  setIsOnSale,

  discountPercent,
  setDiscountPercent,

  setFile,

  uploading,

  editingProduct,

  createProduct,
  updateProduct,
}: ProductDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {editingProduct ? "Editar Producto" : "Nuevo Producto"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <label className="text-sm font-medium">Nombre</label>
          <Input
            placeholder="Nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label className="text-sm font-medium">Descripción</label>
          <Textarea
            placeholder="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border p-2 min-h-24"
          />
          <label className="text-sm font-medium">Precio</label>
          <Input
            placeholder="Precio"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <label className="text-sm font-medium">Stock</label>
          <Input
            placeholder="Stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            disabled={!!editingProduct}
          />
          <label className="text-sm font-medium">Categoría</label>
          <Select
            value={categoryId}
            onValueChange={(value) => {
              setCategoryId(value ?? "");
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {categoryId
                  ? categories.find(
                      (category) => String(category.id) === categoryId,
                    )?.name
                  : "Seleccione categoría"}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex gap-6">
            <Checkbox
              checked={isFeatured}
              onCheckedChange={(value) => setIsFeatured(Boolean(value))}
            />
            <label>Destacado</label>

            <label className="flex items-center gap-2">
              <Checkbox
                checked={isOnSale}
                onCheckedChange={(value) => setIsOnSale(Boolean(value))}
              />
              Oferta
            </label>
          </div>

          {isOnSale && (
            <div className="rounded-lg border border-red-100 bg-red-50/50 p-3">
              <label
                htmlFor="product-discount"
                className="mb-1.5 block text-sm font-medium text-gray-800"
              >
                Descuento (%)
              </label>
              <div className="flex items-center gap-3">
                <Input
                  id="product-discount"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={90}
                  step={1}
                  value={discountPercent}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "") return setDiscountPercent("");
                    const n = Math.trunc(Number(value));
                    if (Number.isFinite(n)) {
                      setDiscountPercent(String(Math.min(Math.max(n, 0), 90)));
                    }
                  }}
                  className="w-28 bg-white"
                />
                <p className="text-sm text-gray-600">
                  {Number(discountPercent) > 0 && Number(price) > 0
                    ? `Precio final: Bs ${(
                        Math.round(
                          Number(price) * (100 - Number(discountPercent)),
                        ) / 100
                      ).toFixed(2)}`
                    : "Con 0% se muestra como oferta sin descuento."}
                </p>
              </div>
            </div>
          )}

          <Input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="flex justify-end gap-3 mt-5">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>

          <Button
            disabled={uploading}
            onClick={() => (editingProduct ? updateProduct() : createProduct())}
          >
            {uploading ? "Subiendo..." : "Guardar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
