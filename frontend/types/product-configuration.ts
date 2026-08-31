// types/product-configuration.ts

export interface ProductColorImage {
  id: number;
  imageUrl: string;
}

export interface ProductColor {
  id: number;
  name: string;
  images: ProductColorImage[];
}

export interface ProductOptionValue {
  id: number;
  value: string;
}

export interface ProductOption {
  id: number;
  name: string;
  values: ProductOptionValue[];
}

export interface ProductConfigurationOption {
  id: number;
  option: {
    id: number;
    name: string;
  };
  optionValue: {
    id: number;
    value: string;
  };
}

export interface ProductConfiguration {
  id: number;
  price: number | string;
  isActive: boolean;
  options: ProductConfigurationOption[];
}
