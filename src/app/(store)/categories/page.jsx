import React from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";
import { getCategories, getProducts } from "@/lib/data";
import { CategoryIcon } from "@/components/CategoryIcon";

export const revalidate = 60;

export const metadata = {
  title: "Departments",
  description:
    "Browse all departments at ArikeCollections — Fashion, Shoes, Bags, Jewellery, Beauty, Gadgets & Home Essentials.",
};

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const countByCategoryId = new Map();
  for (const product of products) {
    if (product.category_id) {
      countByCategoryId.set(
        product.category_id,
        (countByCategoryId.get(product.category_id) || 0) + 1
      );
    }
  }

  return (
    <div className="bg-white dark:bg-[#040B16] min-h-[75vh]">
      <div className="bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-100 mb-2">
            ArikeCollections Departments
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white">
            Shop by Department
          </h1>
          <p className="text-sm sm:text-base text-white/90 mt-2.5 max-w-2xl leading-relaxed">
            Explore our curated departments from everyday fashion to smart home
            essentials — organized for effortless discovery.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {categories.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-sky-200 dark:border-slate-700 bg-white dark:bg-[#0B172E] p-14 text-center">
            <FolderKanban className="h-12 w-12 text-[#0284C7]/50 dark:text-slate-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Departments coming soon
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-md mx-auto">
              We are organizing our latest collections for you. Check back
              shortly or browse our full shop.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-sm font-semibold shadow-md shadow-sky-500/20"
            >
              <span>Browse All Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {categories.map((category) => {
              const count = countByCategoryId.get(category.id) || 0;
              return (
                <Link
                  key={category.id}
                  href={`/shop?category=${category.slug}`}
                  className="group rounded-3xl border border-sky-100 dark:border-slate-800 bg-white dark:bg-[#0B172E] p-6 hover:border-[#0284C7]/60 hover:shadow-xl hover:shadow-sky-500/10 transition-all flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-14 w-14 rounded-2xl bg-sky-50 dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-sky-300 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <CategoryIcon
                        slug={category.slug}
                        name={category.name}
                        className="h-7 w-7"
                      />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 text-xs font-bold border border-sky-200 dark:border-slate-700">
                      {count} {count === 1 ? "item" : "items"}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-sky-300 transition-colors">
                    {category.name}
                  </h2>
                  {category.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed flex-1">
                      {category.description}
                    </p>
                  )}

                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#0284C7] dark:text-sky-300 group-hover:gap-2.5 transition-all">
                    <span>Explore Department</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
