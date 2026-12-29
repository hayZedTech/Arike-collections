"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSendReset(e) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      toast.error("Please enter your admin email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Could not send reset link.");
        return;
      }

      setSent(true);
      toast.success("Password reset link sent! Check your inbox.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send reset email."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-sky-100/70 dark:from-[#040B16] dark:via-[#071631] dark:to-[#0C214A] flex flex-col items-center justify-center p-4 relative">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-800 rounded-3xl shadow-2xl shadow-sky-500/10 p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
              Reset Admin Password
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Enter your admin email and we&apos;ll send you a secure link to
              choose a new password.
            </p>
          </div>
        </div>

        {sent ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Check Your Email
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                If an admin account exists for{" "}
                <strong className="text-slate-900 dark:text-white">
                  {email.trim()}
                </strong>
                , we&apos;ve sent a password reset link.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="w-full px-5 py-2.5 rounded-full border border-sky-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-100 cursor-pointer"
            >
              Send to a different email or resend
            </button>
          </div>
        ) : (
          <form onSubmit={handleSendReset} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="arikeadeireoluwa31@gmail.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-sky-50/40 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-sky-500/25 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending Reset Link...</span>
                </>
              ) : (
                <span>Send Password Reset Link</span>
              )}
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0284C7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Admin Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
