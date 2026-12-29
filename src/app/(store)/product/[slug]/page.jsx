import React from "react";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getProductReviews,
  getRelatedProducts,
  getStoreSettings,
} from "@/lib/data";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  return {
    title: product.name,
    description:
      product.description ||
      `Shop ${product.name} at ArikeCollections — Curated Quality & Timeless Style.`,
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getStoreSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const [reviews, relatedProducts] = await Promise.all([
    getProductReviews(product.id),
    getRelatedProducts(product, 4),
  ]);

  return (
    <ProductDetailClient
      product={product}
      settings={settings}
      initialReviews={reviews}
      relatedProducts={relatedProducts}
    />
  );
}
