"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  MessageSquareHeart,
  Package,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { formatNaira, UNIT_LABELS } from "@/lib/utils";
import { compressImageForUpload } from "@/lib/imageCompression";
import { confirmAction } from "@/lib/swal";
import { ReviewManager } from "@/components/admin/ReviewManager";
import { SearchableCategorySelect } from "@/components/admin/SearchableCategorySelect";
import { SearchableVariantPicker } from "@/components/admin/SearchableVariantPicker";
import { ResponsiveMobileCard } from "@/components/admin/ResponsiveMobileCard";
import { TablePagination } from "@/components/admin/TablePagination";

const EMPTY_FORM = {
  id: null,
  name: "",
  description: "",
  price: "",
  compare_at_price: "",
  stock: "1",
  category_id: "",
  images: [],
  sizes: [],
  colors: [],
  is_featured: false,
  is_flash_deal: false,
  is_active: true,
  sourcing: "in_stock",
  lead_time: "",
  unit_label: "Piece",
  wholesale_min_qty: "",
  wholesale_price: "",
};

export function ProductManager({
  initialProducts,
  categories,
  initialReviews = [],
}) {
  const [products, setProducts] = useState(initialProducts);
  const [activeTab, setActiveTab] = useState("catalog");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [nowMs] = useState(() => Date.now());
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  const [modalOpen, setModalOpen] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredProducts = useMemo(() => {
    let list = products;

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category?.name?.toLowerCase().includes(q)
      );
    }

    if (categoryFilter !== "all") {
      list = list.filter((p) => p.category_id === categoryFilter);
    }

    if (stockFilter === "in_stock") {
      list = list.filter((p) => Number(p.stock) > 0);
    } else if (stockFilter === "low_stock") {
      list = list.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 3);
    } else if (stockFilter === "out_of_stock") {
      list = list.filter((p) => Number(p.stock) <= 0);
    }

    if (visibilityFilter === "active") {
      list = list.filter((p) => p.is_active);
    } else if (visibilityFilter === "draft") {
      list = list.filter((p) => !p.is_active);
    } else if (visibilityFilter === "featured") {
      list = list.filter((p) => p.is_featured);
    } else if (visibilityFilter === "flash_deal") {
      list = list.filter((p) => p.is_flash_deal);
    }

    if (dateFilter !== "all") {
      const startOfToday = new Date(nowMs);
      startOfToday.setHours(0, 0, 0, 0);
      const cutoff =
        dateFilter === "today"
          ? startOfToday.getTime()
          : dateFilter === "7d"
            ? nowMs - 7 * 24 * 60 * 60 * 1000
            : nowMs - 30 * 24 * 60 * 60 * 1000;
      list = list.filter(
        (p) => p.created_at && new Date(p.created_at).getTime() >= cutoff
      );
    }

    const sorted = [...list];
    if (sortBy === "newest") {
      sorted.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );
    } else if (sortBy === "oldest") {
      sorted.sort(
        (a, b) =>
          new Date(a.created_at || 0).getTime() -
          new Date(b.created_at || 0).getTime()
      );
    } else if (sortBy === "price_asc") {
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "stock_asc") {
      sorted.sort((a, b) => Number(a.stock) - Number(b.stock));
    } else if (sortBy === "stock_desc") {
      sorted.sort((a, b) => Number(b.stock) - Number(a.stock));
    }

    return sorted;
  }, [
    products,
    search,
    categoryFilter,
    stockFilter,
    visibilityFilter,
    dateFilter,
    sortBy,
    nowMs,
  ]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    dateFilter !== "all" ||
    categoryFilter !== "all" ||
    stockFilter !== "all" ||
    visibilityFilter !== "all" ||
    sortBy !== "newest";

  function resetFilters() {
    setSearch("");
    setDateFilter("all");
    setCategoryFilter("all");
    setStockFilter("all");
    setVisibilityFilter("all");
    setSortBy("newest");
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  function openCreateModal() {
    const firstCategory = [...categories].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    )[0];
    setForm({
      ...EMPTY_FORM,
      category_id: firstCategory?.id || "",
    });
    setModalOpen(true);
  }

  function openEditModal(product) {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      compare_at_price:
        product.compare_at_price !== null
          ? String(product.compare_at_price)
          : "",
      stock: String(product.stock),
      category_id: product.category_id || "",
      images: product.images || [],
      sizes: product.sizes || [],
      colors: product.colors || [],
      is_featured: Boolean(product.is_featured),
      is_flash_deal: Boolean(product.is_flash_deal),
      is_active: Boolean(product.is_active),
      sourcing: product.market_meta?.sourcing || "in_stock",
      lead_time: product.market_meta?.lead_time || "",
      unit_label: product.market_meta?.unit_label || "Piece",
      wholesale_min_qty:
        product.market_meta?.wholesale_min_qty != null
          ? String(product.market_meta.wholesale_min_qty)
          : "",
      wholesale_price:
        product.market_meta?.wholesale_price != null
          ? String(product.market_meta.wholesale_price)
          : "",
    });
    setModalOpen(true);
  }

  async function handleImageUpload(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const uploaded = [];
      for (const rawFile of Array.from(files)) {
        let readyFile;
        try {
          readyFile = await compressImageForUpload(rawFile);
        } catch (compErr) {
          toast.error(
            compErr instanceof Error
              ? compErr.message
              : `${rawFile.name} exceeds the 4 MB limit.`
          );
          continue;
        }

        const fd = new FormData();
        fd.append("file", readyFile);
        fd.append("folder", "arike-collections/products");

        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || `Failed to upload ${rawFile.name}`);
          continue;
        }
        uploaded.push({ url: data.url, public_id: data.public_id });
      }

      if (uploaded.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, ...uploaded],
        }));
        toast.success(
          `${uploaded.length} image${uploaded.length > 1 ? "s" : ""} optimized & uploaded`
        );
      }
    } catch {
      toast.error("Image upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleRemoveImage(img) {
    const confirmed = await confirmAction({
      title: "Remove this image?",
      text: "This photo will be removed from this product and deleted from Cloudinary.",
      confirmText: "Yes, remove image",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((i) => i.public_id !== img.public_id),
    }));
    if (img.public_id) {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_id: img.public_id }),
      }).catch(() => {});
    }
    toast.success("Image removed");
  }

  function makePrimaryImage(index) {
    if (index === 0) return;
    setForm((prev) => {
      const copy = [...prev.images];
      const [chosen] = copy.splice(index, 1);
      return { ...prev, images: [chosen, ...copy] };
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      compare_at_price: form.compare_at_price
        ? Number(form.compare_at_price)
        : null,
      stock: Number(form.stock || 0),
      category_id: form.category_id || null,
      images: form.images,
      sizes: form.sizes,
      colors: form.colors,
      is_featured: form.is_featured,
      is_flash_deal: form.is_flash_deal,
      is_active: form.is_active,
      market_meta: {
        sourcing: form.sourcing || "in_stock",
        lead_time: form.lead_time.trim(),
        unit_label: form.unit_label || "Piece",
        wholesale_min_qty: form.wholesale_min_qty
          ? Number(form.wholesale_min_qty)
          : null,
        wholesale_price: form.wholesale_price
          ? Number(form.wholesale_price)
          : null,
      },
    };

    try {
      const url = form.id ? `/api/products/${form.id}` : "/api/products";
      const method = form.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Could not save product.");
        return;
      }

      if (form.id) {
        setProducts((prev) =>
          prev.map((p) => (p.id === form.id ? data.product : p))
        );
        toast.success("Product updated!");
      } else {
        setProducts((prev) => [data.product, ...prev]);
        toast.success("Product created!");
      }

      setModalOpen(false);
    } catch {
      toast.error("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickToggle(product, field) {
    const nextValue = !product[field];
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: nextValue }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Update failed.");
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? data.product : p))
    );
    toast.success("Product updated");
  }

  async function handleDelete(product) {
    const confirmed = await confirmAction({
      title: `Delete "${product.name}"?`,
      text: "This product and all its Cloudinary images will be permanently removed.",
      confirmText: "Yes, delete product",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/products/${product.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not delete product.");
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    toast.success("Product deleted");
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Products &amp; Reviews
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Add, price, feature, or manage customer reviews from one clean view.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-sm font-semibold shadow-md shadow-sky-500/20 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Sub-view Switcher */}
      <div className="inline-flex p-1 rounded-2xl bg-sky-50 dark:bg-[#071124] border border-sky-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab("catalog")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "catalog"
              ? "bg-[#0284C7] text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-[#0284C7]"
          }`}
        >
          <Package className="h-3.5 w-3.5" />
          <span>Catalog ({products.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("reviews")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "reviews"
              ? "bg-[#0284C7] text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-[#0284C7]"
          }`}
        >
          <MessageSquareHeart className="h-3.5 w-3.5" />
          <span>Reviews ({initialReviews.length})</span>
        </button>
      </div>

      {activeTab === "reviews" ? (
        <ReviewManager initialReviews={initialReviews} embedded />
      ) : (
        <>
          <div className="space-y-3">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search products by name or category..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by date added"
                  className="px-3.5 py-2 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7] cursor-pointer"
                >
                  <option value="all">All Dates</option>
                  <option value="today">Added Today</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by category"
                  className="px-3.5 py-2 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7] cursor-pointer max-w-[170px]"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <select
                  value={stockFilter}
                  onChange={(e) => {
                    setStockFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by stock"
                  className="px-3.5 py-2 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7] cursor-pointer"
                >
                  <option value="all">All Stock</option>
                  <option value="in_stock">In Stock</option>
                  <option value="low_stock">Low Stock (1–3)</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>

                <select
                  value={visibilityFilter}
                  onChange={(e) => {
                    setVisibilityFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by visibility"
                  className="px-3.5 py-2 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7] cursor-pointer"
                >
                  <option value="all">All Visibility</option>
                  <option value="active">Active Only</option>
                  <option value="draft">Drafts Only</option>
                  <option value="featured">Featured</option>
                  <option value="flash_deal">Flash Deals</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort products"
                  className="px-3.5 py-2 rounded-full bg-sky-50 dark:bg-[#0284C7]/20 border border-sky-200 dark:border-sky-500/40 text-xs font-bold text-[#0284C7] dark:text-sky-200 focus:outline-none cursor-pointer"
                >
                  <option value="newest">Sort: Newest Added</option>
                  <option value="oldest">Sort: Oldest Added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="stock_asc">Stock: Low to High</option>
                  <option value="stock_desc">Stock: High to Low</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-3 py-2 rounded-full text-xs font-bold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing{" "}
              <span className="font-bold text-slate-800 dark:text-white">
                {filteredProducts.length}
              </span>{" "}
              of {products.length} products
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-sky-100 dark:border-slate-800 shadow-xs p-12 text-center">
              <Package className="h-12 w-12 text-[#0284C7]/50 mx-auto mb-3" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {hasActiveFilters
                  ? "No matching products"
                  : "No products added yet"}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {hasActiveFilters
                  ? "Try clearing or changing your filters."
                  : "Click \"Add Product\" to upload images to Cloudinary and publish your first piece."}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden lg:block bg-white dark:bg-[#0B172E] rounded-2xl border border-sky-100 dark:border-slate-800 shadow-xs overflow-hidden">
                <table className="w-full table-fixed text-left text-sm">
                  <thead className="bg-sky-50/70 dark:bg-[#071124] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
                    <tr>
                      <th className="w-[41%] px-4 py-3.5">Product &amp; Category</th>
                      <th className="w-[22%] px-4 py-3.5">Price &amp; Stock</th>
                      <th className="w-[22%] px-4 py-3.5">Visibility</th>
                      <th className="w-[15%] px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100 dark:divide-slate-800">
                    {paginatedProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="hover:bg-sky-50/40 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="relative h-12 w-12 rounded-xl bg-sky-50 dark:bg-slate-800 overflow-hidden shrink-0 border border-sky-100 dark:border-slate-700">
                              {product.images?.[0]?.url ? (
                                <Image
                                  src={product.images[0].url}
                                  alt={product.name}
                                  fill
                                  sizes="48px"
                                  className="object-contain p-0.5"
                                />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center text-slate-400">
                                  <Package className="h-5 w-5" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-slate-900 dark:text-white truncate">
                                {product.name}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 text-[11px] font-semibold border border-sky-100 dark:border-slate-700">
                                  {product.category?.name || "Other"}
                                </span>
                                {product.market_meta?.sourcing ===
                                  "china_preorder" && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                                    Pre-Order
                                  </span>
                                )}
                                {product.market_meta?.wholesale_min_qty >= 2 && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                    Bulk {product.market_meta.wholesale_min_qty}+
                                  </span>
                                )}
                                {product.created_at && (
                                  <span className="text-[10px] text-slate-400">
                                    • Added{" "}
                                    {new Date(
                                      product.created_at
                                    ).toLocaleDateString("en-NG", {
                                      dateStyle: "medium",
                                    })}
                                  </span>
                                )}
                              </div>
                              {(product.sizes?.length > 0 ||
                                product.colors?.length > 0) && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-1">
                                  {[
                                    product.sizes?.length
                                      ? `Sizes: ${product.sizes.join(", ")}`
                                      : null,
                                    product.colors?.length
                                      ? `Colors: ${product.colors.join(", ")}`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(" • ")}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-[#0284C7] dark:text-sky-300">
                              {formatNaira(Number(product.price))}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                product.stock <= 0
                                  ? "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                  : product.stock <= 3
                                    ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                    : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              }`}
                            >
                              {product.stock} in stock
                            </span>
                          </div>
                          {product.compare_at_price && (
                            <p className="text-xs text-slate-400 line-through mt-0.5">
                              {formatNaira(Number(product.compare_at_price))}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickToggle(product, "is_active")
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                                product.is_active
                                  ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200"
                              }`}
                            >
                              {product.is_active ? (
                                <Eye className="h-3 w-3" />
                              ) : (
                                <EyeOff className="h-3 w-3" />
                              )}
                              {product.is_active ? "Active" : "Draft"}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleQuickToggle(product, "is_featured")
                              }
                              title="Toggle Featured"
                              className={`p-1.5 rounded-full border cursor-pointer ${
                                product.is_featured
                                  ? "bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-200"
                                  : "bg-white dark:bg-slate-800 text-slate-300 border-sky-100 dark:border-slate-700 hover:text-amber-500"
                              }`}
                            >
                              <Star
                                className="h-3.5 w-3.5"
                                fill={
                                  product.is_featured ? "currentColor" : "none"
                                }
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleQuickToggle(product, "is_flash_deal")
                              }
                              title="Toggle Flash Deal"
                              className={`p-1.5 rounded-full border cursor-pointer ${
                                product.is_flash_deal
                                  ? "bg-sky-50 dark:bg-[#0284C7]/25 text-[#0284C7] dark:text-sky-300 border-sky-200"
                                  : "bg-white dark:bg-slate-800 text-slate-300 border-sky-100 dark:border-slate-700 hover:text-[#0284C7]"
                              }`}
                            >
                              <Zap
                                className="h-3.5 w-3.5"
                                fill={
                                  product.is_flash_deal ? "currentColor" : "none"
                                }
                              />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewingProduct(product)}
                              className="p-2 rounded-lg text-slate-600 dark:text-slate-200 hover:text-[#0284C7] hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer"
                              aria-label="View product details"
                              title="View product details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="p-2 rounded-lg text-slate-600 dark:text-slate-200 hover:text-[#0284C7] hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer"
                              aria-label="Edit product"
                              title="Edit product"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                              aria-label="Delete product"
                              title="Delete product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="lg:hidden space-y-3">
                {paginatedProducts.map((product) => (
                  <ResponsiveMobileCard
                    key={product.id}
                    avatar={
                      <div className="relative h-11 w-11 rounded-xl bg-sky-50 dark:bg-slate-800 overflow-hidden border border-sky-100 dark:border-slate-700">
                        {product.images?.[0]?.url ? (
                          <Image
                            src={product.images[0].url}
                            alt={product.name}
                            fill
                            sizes="44px"
                            className="object-contain p-0.5"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-slate-400">
                            <Package className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                    }
                    title={product.name}
                    subtitle={`/${product.slug}`}
                    badge={
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          product.is_active
                            ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200"
                        }`}
                      >
                        {product.is_active ? "Active" : "Draft"}
                      </span>
                    }
                    rows={[
                      {
                        label: "Category",
                        value: product.category?.name || "Other",
                      },
                      {
                        label: "Price",
                        value: (
                          <span className="text-[#0284C7] dark:text-sky-300">
                            {formatNaira(Number(product.price))}
                          </span>
                        ),
                      },
                      {
                        label: "Stock",
                        value: `${product.stock} unit${product.stock === 1 ? "" : "s"}`,
                      },
                    ]}
                    actions={
                      <>
                        <button
                          type="button"
                          onClick={() => handleQuickToggle(product, "is_active")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-100 cursor-pointer"
                        >
                          {product.is_active ? "Hide" : "Publish"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleQuickToggle(product, "is_flash_deal")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                            product.is_flash_deal
                              ? "bg-sky-50 text-[#0284C7] border-sky-200"
                              : "border-sky-200 text-slate-600 dark:text-slate-200"
                          }`}
                        >
                          <Zap className="h-3.5 w-3.5" />
                          <span>Deal</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setViewingProduct(product)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-sky-200 text-xs font-bold cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    }
                  />
                ))}
              </div>

              <TablePagination
                currentPage={safePage}
                totalItems={filteredProducts.length}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
              />
            </>
          )}
        </>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {form.id ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-slate-500 hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-bold text-slate-900 dark:text-white">
                    Product Images (Cloudinary)
                  </label>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-300">
                    Auto-compressed • Max 4 MB each
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {form.images.map((img, idx) => (
                    <div
                      key={img.public_id || img.url}
                      className="relative aspect-square rounded-2xl overflow-hidden border border-sky-100 dark:border-slate-700 group"
                    >
                      <Image
                        src={img.url}
                        alt="Product preview"
                        fill
                        sizes="140px"
                        className="object-contain p-1"
                      />
                      {idx === 0 && (
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#0284C7] text-white text-[10px] font-bold">
                          Primary
                        </span>
                      )}
                      <div className="absolute top-1.5 right-1.5 flex gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => makePrimaryImage(idx)}
                            title="Make primary image"
                            className="p-1 rounded-full bg-white/90 text-[#0284C7] hover:bg-white shadow-xs cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(img)}
                          title="Remove image"
                          className="p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 shadow-xs cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <label className="aspect-square rounded-2xl border-2 border-dashed border-sky-200 dark:border-slate-600 hover:border-[#0284C7] hover:bg-sky-50/50 dark:hover:bg-slate-800/50 flex flex-col items-center justify-center text-center p-2 cursor-pointer transition-colors">
                    {uploading ? (
                      <>
                        <Loader2 className="h-6 w-6 text-[#0284C7] dark:text-sky-300 animate-spin mb-1" />
                        <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-200">
                          Optimizing...
                        </span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-6 w-6 text-[#0284C7] dark:text-sky-300 mb-1" />
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-200">
                          Upload
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploading}
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Classic Sky Tote Bag"
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Category
                  </label>
                  <SearchableCategorySelect
                    categories={categories}
                    value={form.category_id}
                    onChange={(nextCategoryId) =>
                      setForm((prev) => ({
                        ...prev,
                        category_id: nextCategoryId,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, stock: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Selling Price (₦) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    placeholder="e.g. 25000"
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Compare-at / Old Price (₦, Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={form.compare_at_price}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        compare_at_price: e.target.value,
                      }))
                    }
                    placeholder="e.g. 32000"
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Highlight quality, materials, dimensions, or usage details..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-sky-100 dark:border-slate-800">
                <SearchableVariantPicker
                  mode="sizes"
                  label="Sizes"
                  values={form.sizes}
                  onChange={(nextSizes) =>
                    setForm((prev) => ({ ...prev, sizes: nextSizes }))
                  }
                />

                <SearchableVariantPicker
                  mode="colors"
                  label="Colors"
                  values={form.colors}
                  onChange={(nextColors) =>
                    setForm((prev) => ({ ...prev, colors: nextColors }))
                  }
                />
              </div>

              <div className="rounded-2xl bg-sky-50/50 dark:bg-[#071124] border border-sky-100 dark:border-slate-800 p-4 space-y-3.5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-300">
                    Import Sourcing &amp; Wholesale Pricing (Optional)
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Ideal for pre-order items, international sourcing, or bulk /
                    dozen discounts.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Availability Mode
                    </label>
                    <select
                      value={form.sourcing}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, sourcing: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:border-[#0284C7]"
                    >
                      <option value="in_stock">Ready Stock (Ships Fast)</option>
                      <option value="china_preorder">
                        Pre-Order (International Sourcing)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Selling Unit
                    </label>
                    <select
                      value={form.unit_label}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          unit_label: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:border-[#0284C7]"
                    >
                      {UNIT_LABELS.map((u) => (
                        <option key={u} value={u}>
                          Per {u}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Delivery ETA (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.lead_time}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          lead_time: e.target.value,
                        }))
                      }
                      placeholder={
                        form.sourcing === "china_preorder"
                          ? "e.g. 7–14 Days"
                          : "e.g. Same / Next Day"
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Wholesale / Bulk Min Qty (Optional)
                    </label>
                    <input
                      type="number"
                      min={2}
                      value={form.wholesale_min_qty}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          wholesale_min_qty: e.target.value,
                        }))
                      }
                      placeholder="e.g. 6"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Wholesale Unit Price (₦, Optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.wholesale_price}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          wholesale_price: e.target.value,
                        }))
                      }
                      placeholder="Discounted price per unit"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_active: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-[#0284C7]"
                  />
                  <span>Active (live in store)</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_featured: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-[#0284C7]"
                  />
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>Featured</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_flash_deal}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_flash_deal: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-[#0284C7]"
                  />
                  <Zap className="h-4 w-4 text-[#0284C7]" />
                  <span>Flash Deal</span>
                </label>
              </div>

              <div className="pt-4 border-t border-sky-100 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-sky-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-sky-500/20 cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{form.id ? "Save Changes" : "Create Product"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Product details"
        >
          <div className="bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                  {viewingProduct.name}
                </h2>
                <p className="text-xs text-[#0284C7] dark:text-sky-300 font-semibold">
                  {viewingProduct.category?.name || "Other"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                className="p-2 rounded-full text-slate-500 hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                aria-label="Close product details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              {viewingProduct.images?.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {viewingProduct.images.map((img, idx) => (
                    <div
                      key={img.public_id || img.url || idx}
                      className="relative aspect-square rounded-xl overflow-hidden bg-sky-50 dark:bg-[#071124] border border-sky-100 dark:border-slate-700"
                    >
                      <Image
                        src={img.url}
                        alt={`${viewingProduct.name} ${idx + 1}`}
                        fill
                        sizes="140px"
                        className="object-contain p-1"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-sky-50/60 dark:bg-[#071124] border border-sky-100 dark:border-slate-800 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                    Price
                  </p>
                  <p className="text-base font-extrabold text-[#0284C7] dark:text-sky-300 mt-0.5">
                    {formatNaira(Number(viewingProduct.price))}
                  </p>
                  {viewingProduct.compare_at_price && (
                    <p className="text-xs text-slate-400 line-through">
                      {formatNaira(Number(viewingProduct.compare_at_price))}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-sky-50/60 dark:bg-[#071124] border border-sky-100 dark:border-slate-800 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                    Stock
                  </p>
                  <p className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {viewingProduct.stock}
                  </p>
                </div>

                <div className="rounded-xl bg-sky-50/60 dark:bg-[#071124] border border-sky-100 dark:border-slate-800 p-3 col-span-2 sm:col-span-1">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                    Availability
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {viewingProduct.market_meta?.sourcing === "china_preorder"
                      ? "Pre-Order"
                      : "Ready Stock"}
                  </p>
                  {viewingProduct.market_meta?.lead_time && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      ETA: {viewingProduct.market_meta.lead_time}
                    </p>
                  )}
                </div>
              </div>

              {(viewingProduct.market_meta?.wholesale_min_qty >= 2 ||
                viewingProduct.market_meta?.unit_label) && (
                <div className="rounded-xl bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Selling Unit: Per{" "}
                    {viewingProduct.market_meta?.unit_label || "Piece"}
                  </span>
                  {viewingProduct.market_meta?.wholesale_min_qty >= 2 &&
                    viewingProduct.market_meta?.wholesale_price && (
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        Bulk {viewingProduct.market_meta.wholesale_min_qty}+:{" "}
                        {formatNaira(
                          Number(viewingProduct.market_meta.wholesale_price)
                        )}{" "}
                        each
                      </span>
                    )}
                </div>
              )}

              {(viewingProduct.sizes?.length > 0 ||
                viewingProduct.colors?.length > 0) && (
                <div className="space-y-2">
                  {viewingProduct.sizes?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Sizes
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingProduct.sizes.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-0.5 rounded-md bg-sky-50 dark:bg-slate-800 border border-sky-100 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {viewingProduct.colors?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Colors
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingProduct.colors.map((c) => (
                          <span
                            key={c}
                            className="px-2.5 py-0.5 rounded-md bg-sky-50 dark:bg-slate-800 border border-sky-100 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Description
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                  {viewingProduct.description || "No description provided."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    viewingProduct.is_active
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                >
                  {viewingProduct.is_active ? "Active on Storefront" : "Draft"}
                </span>
                {viewingProduct.is_featured && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    Featured
                  </span>
                )}
                {viewingProduct.is_flash_deal && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-[#0284C7] border border-sky-200">
                    Flash Deal
                  </span>
                )}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-sky-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                className="px-5 py-2 rounded-full border border-sky-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-200 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewingProduct;
                  setViewingProduct(null);
                  openEditModal(target);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] text-white text-sm font-bold shadow-md shadow-sky-500/20 cursor-pointer"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Product</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
