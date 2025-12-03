export type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  created_at: string;
  updated_at: string | null;
};

export type ProductCreate = {
  name: string;
  description?: string;
  price: number;
  stock: number;
};

export type ProductUpdate = {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
};
