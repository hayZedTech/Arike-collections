"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Eye,
  EyeOff,
  MessageSquareHeart,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { confirmAction } from "@/lib/swal";

export function ReviewManager({ initialReviews = [], embedded = false }) {
  const [reviews, setReviews] = useState(initialReviews);

  async function handleToggleApproved(review) {
    const res = await fetch(`/api/reviews/${review.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_approved: !review.is_approved }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not update review.");
      return;
    }
    setReviews((prev) =>
      prev.map((r) => (r.id === review.id ? data.review : r))
    );
    toast.success(data.review.is_approved ? "Review visible" : "Review hidden");
  }

  async function handleDelete(review) {
    const confirmed = await confirmAction({
      title: "Delete this review?",
      text: `Remove review by ${review.reviewer_name}?`,
      confirmText: "Yes, delete",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/reviews/${review.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete review.");
      return;
    }
    setReviews((prev) => prev.filter((r) => r.id !== review.id));
    toast.success("Review deleted");
  }

  return (
    <div className={embedded ? "space-y-5" : "max-w-5xl mx-auto space-y-6"}>
      {!embedded && (
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Customer Reviews
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Moderate customer star ratings and feedback submitted on product
            pages.
          </p>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-dashed border-sky-200 dark:border-slate-700 p-12 text-center">
          <MessageSquareHeart className="h-11 w-11 text-[#0284C7]/50 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            No customer reviews yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Product reviews submitted by shoppers will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white dark:bg-[#0B172E] rounded-2xl border border-sky-100 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {rev.reviewer_name}
                  </span>
                  {rev.is_verified_purchase && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                      <BadgeCheck className="h-3 w-3" />
                      Verified Buyer
                    </span>
                  )}
                  {rev.product && (
                    <Link
                      href={`/product/${rev.product.slug}`}
                      target="_blank"
                      className="text-xs font-semibold text-[#0284C7] dark:text-sky-300 hover:underline"
                    >
                      on {rev.product.name}
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= rev.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs text-slate-400">
                    {new Date(rev.created_at).toLocaleDateString("en-NG")}
                  </span>
                </div>

                {rev.title && (
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {rev.title}
                  </p>
                )}
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {rev.comment}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleApproved(rev)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                    rev.is_approved
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {rev.is_approved ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                  <span>{rev.is_approved ? "Published" : "Hidden"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(rev)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  aria-label="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
