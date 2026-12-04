export interface CartItem {
  key: string;
  productId: number;
  productName: string;
  imageUrl: string | null;

  colorId: number | null;
  colorName: string | null;

  configurationId: number | null;
  configurationSnapshot: {
    option: string;
    value: string;
  }[];

  unitPrice: number;
  quantity: number;
  stock: number;
}
