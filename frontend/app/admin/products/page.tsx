"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { toast } from "sonner";
import ProductDialog from "@/components/product/ProductDialog";
import { Button } from "@/components/ui/button";
import { Product } from "@/types/product";
import { PaginatedResponse } from "@/types/api";
import { Category } from "@/types/category";
import { useDebounce } from "@/hooks/useDebounce";
import DataTable, { DataTableColumn } from "@/components/common/DataTable";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Pencil, Trash2, PackagePlus, Settings2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { DataTableFilters } from "@/components/common/DataTable";
import { usePagination } from "@/hooks/usePagination";
import StockMovementDialog from "@/components/stock/StockMovementDialog";
import { productSchema } from "@/validators/product";
import { useRouter } from "next/navigation";
export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isOnSale, setIsOnSale] = useState(false);
  const [discountPercent, setDiscountPercent] = useState("0");
  const [categoryId, setCategoryId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [featuredFilter, setFeaturedFilter] = useState("all");
  const [onSaleFilter, setOnSaleFilter] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const debouncedSearch = useDebounce(search, 400);
  const [movementDialogOpen, setMovementDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const {
    page,
    setPage,

    pageSize,
    setPageSize,

    total,
    setTotal,

    totalPages,
    setTotalPages,

    resetPage,
  } = usePagination();
  const columns: DataTableColumn<Product>[] = [
    {
      key: "id",
      header: "ID",
    },

    {
      key: "name",
      header: "Nombre",
    },
    {
      key: "imageUrl",
      header: "Imagen",
      render: (product) =>
        product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            width={60}
            height={60}
            className="h-14 w-14 rounded-md object-cover"
          />
        ) : (
          <div className="h-14 w-14 rounded-md bg-muted flex items-center justify-center">
            N/A
          </div>
        ),
    },

    {
      key: "category",
      header: "Categoría",
      render: (product) => (
        <span>{product.category?.name ?? "Sin categoría"}</span>
      ),
    },

    {
      key: "price",
      header: "Precio",
      render: (product) => <span>Bs {product.price}</span>,
    },

    {
      key: "stock",
      header: "Stock",
    },

    {
      key: "isFeatured",
      header: "Destacado",
      render: (product) =>
        product.isFeatured ? (
          <Badge>Destacado</Badge>
        ) : (
          <Badge variant="secondary">No</Badge>
        ),
    },

    {
      key: "isOnSale",
      header: "Oferta",
      render: (product) =>
        product.isOnSale ? (
          <Badge variant="destructive">
            {product.discountPercent
              ? `Oferta -${product.discountPercent}%`
              : "Oferta"}
          </Badge>
        ) : (
          <Badge variant="secondary">No</Badge>
        ),
    },

    {
      key: "actions",
      header: "Acciones",
      render: (product) => (
        <div className="flex gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => openEditModal(product)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              }
            />

            <TooltipContent>Editar producto</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    router.push(`/admin/products/${product.id}/configurations`)
                  }
                >
                  <Settings2 className="h-4 w-4" />
                </Button>
              }
            />

            <TooltipContent>Configurar </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    setSelectedProduct(product);
                    setMovementDialogOpen(true);
                  }}
                >
                  <PackagePlus className="h-4 w-4" />
                </Button>
              }
            />

            <TooltipContent>Registrar movimiento</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    setSelectedProductId(product.id);
                    setConfirmOpen(true);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              }
            />

            <TooltipContent>Eliminar producto</TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ];
  // Cada petición recibe un número; solo se aplica la respuesta más reciente
  // para que una respuesta lenta no pise el resultado del filtro actual.
  const requestIdRef = useRef(0);

  const loadProducts = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      setLoading(true);
      const { data } = await adminApi.get<PaginatedResponse<Product>>(
        "/products",
        {
          params: {
            page,
            limit: pageSize,
            search: debouncedSearch.trim() || undefined,
            featured: featuredFilter === "all" ? undefined : featuredFilter,
            onSale: onSaleFilter === "all" ? undefined : onSaleFilter,
            category: selectedCategory === "all" ? undefined : selectedCategory,
          },
        },
      );

      if (requestId !== requestIdRef.current) return;

      setProducts(data.data);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (error) {
      if (requestId === requestIdRef.current) console.error(error);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [
    page,
    pageSize,
    debouncedSearch,
    selectedCategory,
    featuredFilter,
    onSaleFilter,
  ]);
  const loadCategories = useCallback(async () => {
    try {
      // Todas las categorías para el filtro (el endpoint pagina de a 10).
      const { data } = await adminApi.get("/categories", {
        params: { page: 1, limit: 500 },
      });

      setCategories(data.data);
    } catch (error) {
      console.error(error);
    }
  }, []);
  const router = useRouter();
  async function uploadImage() {
    if (!file) return "";

    const formData = new FormData();

    formData.append("file", file);

    const { data } = await adminApi.post("/uploads", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return data.secure_url;
  }
  function openEditModal(product: Product) {
    setEditingProduct(product);

    setName(product.name);

    setDescription(product.description || "");

    setPrice(String(product.price));

    setStock(String(product.stock));

    setImageUrl(product.imageUrl || "");

    setCategoryId(String(product.category?.id || ""));

    setIsFeatured(product.isFeatured);

    setIsOnSale(product.isOnSale);
    setDiscountPercent(String(product.discountPercent ?? 0));

    setIsModalOpen(true);
  }
  function validateProduct() {
    return productSchema.safeParse({
      name,
      description,
      price: Number(price),
      categoryId: Number(categoryId),
      stock: Number(stock),
    });
  }
  async function createProduct() {
    try {
      const validation = validateProduct();

      if (!validation.success) {
        toast.error(validation.error.issues[0].message);
        return;
      }
      setUploading(true);

      const imageUrl = await uploadImage();
      await adminApi.post("/products", {
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        imageUrl,
        isFeatured,
        isOnSale,
        discountPercent: isOnSale ? Number(discountPercent) || 0 : 0,
        categoryId: Number(categoryId),
      });
      setEditingProduct(null);
      setIsModalOpen(false);

      setName("");
      setDescription("");
      setPrice("");
      setStock("");
      setImageUrl("");
      setCategoryId("");
      setIsFeatured(false);
      setIsOnSale(false);
      setDiscountPercent("0");
      setDiscountPercent("0");
      setUploading(false);
      await loadProducts();
    } catch (error) {
      console.error(error);
    }
  }

  async function updateProduct() {
    if (!editingProduct) return;
    const validation = validateProduct();

    if (!validation.success) {
      toast.error(validation.error.issues[0].message);
      return;
    }
    try {
      await adminApi.patch(`/products/${editingProduct.id}`, {
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        imageUrl,
        categoryId: Number(categoryId),
        isFeatured,
        isOnSale,
        discountPercent: isOnSale ? Number(discountPercent) || 0 : 0,
      });

      setIsModalOpen(false);

      await loadProducts();
    } catch (error) {
      console.error(error);
    }
  }

  async function deleteProduct(id: number) {
    try {
      await adminApi.delete(`/products/${id}`);

      toast.success("Producto eliminado correctamente.");

      await loadProducts();
    } catch (error: unknown) {
      console.error(error);

      if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response as {
          data?: { message?: string };
        };

        toast.error(response.data?.message ?? "Error al eliminar producto");
      }
    }
  }
  const openCreateModal = () => {
    setEditingProduct(null);

    setName("");
    setDescription("");
    setPrice("");
    setStock("");

    setCategoryId("");

    setIsFeatured(false);
    setIsOnSale(false);
    setDiscountPercent("0");

    setFile(null);

    setIsModalOpen(true);
  };
  useEffect(() => {
    resetPage();
  }, [
    debouncedSearch,
    selectedCategory,
    featuredFilter,
    onSaleFilter,
    resetPage,
  ]);
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  return (
    <main className="max-w-7xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-8">Administración de Productos</h1>
      <DataTable<Product>
        data={products}
        columns={columns}
        loading={loading}
        toolbar={{
          search,
          onSearchChange: setSearch,
          buttonText: "Nuevo Producto",
          onCreate: () => openCreateModal(),
        }}
        filters={
          <DataTableFilters
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            featuredFilter={featuredFilter}
            onFeaturedChange={setFeaturedFilter}
            onSaleFilter={onSaleFilter}
            onSaleChange={setOnSaleFilter}
          />
        }
        pagination={{
          page,
          totalPages,
          total,
          pageSize,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(1);
          },
        }}
        emptyState={{
          title: "No hay productos",
          description: "Intenta cambiar los filtros o crear un nuevo producto.",
        }}
      />

      <div className="border-t px-6 py-4"></div>

      <ProductDialog
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        name={name}
        setName={setName}
        description={description}
        setDescription={setDescription}
        price={price}
        setPrice={setPrice}
        stock={stock}
        setStock={setStock}
        categoryId={categoryId}
        setCategoryId={setCategoryId}
        categories={categories}
        isFeatured={isFeatured}
        setIsFeatured={setIsFeatured}
        isOnSale={isOnSale}
        setIsOnSale={setIsOnSale}
        discountPercent={discountPercent}
        setDiscountPercent={setDiscountPercent}
        setFile={setFile}
        uploading={uploading}
        editingProduct={editingProduct}
        createProduct={createProduct}
        updateProduct={updateProduct}
      />
      <StockMovementDialog
        open={movementDialogOpen}
        onOpenChange={setMovementDialogOpen}
        product={selectedProduct}
        onSuccess={loadProducts}
      />
      <ConfirmDialog
        open={confirmOpen}
        title="Eliminar producto"
        description="Esta acción no se puede deshacer."
        onConfirm={async () => {
          if (selectedProductId !== null) {
            await deleteProduct(selectedProductId);
          }

          setConfirmOpen(false);
          setSelectedProductId(null);
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setSelectedProductId(null);
        }}
      />
    </main>
  );
}
