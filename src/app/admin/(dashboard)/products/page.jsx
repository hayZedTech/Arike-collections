import React from "react";
import { getCategories, getProducts, getAllReviews } from "@/lib/data";
import { ProductManager } from "@/components/admin/ProductManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories, reviews] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories(),
    getAllReviews(),
  ]);

  return (
    <ProductManager
      initialProducts={products}
      categories={categories}
      initialReviews={reviews}
    />
  );
}
