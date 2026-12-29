"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { CartItem, StoreSettings } from "@/types/store";
import { buildWhatsAppUrl, formatLKR } from "@/lib/categories";
import { ProductVisual } from "@/components/ProductVisual";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  settings,
  onClose,
  onUpdateQty,
  onClearCart,
}: CartDrawerProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [statusMsg, setStatusMsg] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("lv-customer") || "{}");
      if (saved.name) setName(saved.name);
      if (saved.phone) setPhone(saved.phone);
      if (saved.address) setAddress(saved.address);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      window.addEventListener("keydown", onKey);
      setStatusMsg(null);
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = items.reduce(
    (acc, i) => acc + i.product.price * i.quantity,
    0
  );
  const threshold = settings.freeDeliveryThreshold || 5000;
  const remaining = Math.max(0, threshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / threshold) * 100));

  function buildOrderReceipt(orderNumber?: string): string | null {
    if (items.length === 0) {
      setStatusMsg({ type: "error", text: "Add at least one item first." });
      return null;
    }
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setStatusMsg({
        type: "error",
        text: "Please enter your name, phone number, and delivery address.",
      });
      return null;
    }

    try {
      localStorage.setItem(
        "lv-customer",
        JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
        })
      );
    } catch {
      // ignore
    }

    const lines = [
      `Livinova Order${orderNumber ? ` (${orderNumber})` : ""}`,
      "--------------------",
      ...items.map(
        (i) =>
          `${i.quantity} x ${i.product.name} (${i.product.code}) - ${formatLKR(
            i.product.price * i.quantity
          )}`
      ),
      "--------------------",
      `Subtotal: ${formatLKR(subtotal)} + delivery`,
      "",
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Address: ${address.trim()}`,
    ];

    if (notes.trim()) {
      lines.push(`Note: ${notes.trim()}`);
    }

    return lines.join("\n");
  }

  async function handleWhatsAppOrder() {
    const preview = buildOrderReceipt();
    if (!preview) return;

    setSubmitting(true);
    setStatusMsg(null);
    let orderNum: string | undefined;

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerAddress: address.trim(),
          customerNotes: notes.trim(),
          totalAmount: subtotal,
          items: items.map((i) => ({
            code: i.product.code,
            name: i.product.name,
            price: i.product.price,
            quantity: i.quantity,
          })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        orderNum = data.order?.orderNumber;
      }
    } catch {
      // continue to WhatsApp
    } finally {
      setSubmitting(false);
    }

    const finalMessage = buildOrderReceipt(orderNum) || preview;
    window.open(
      buildWhatsAppUrl(settings.whatsappNumber, finalMessage),
      "_blank"
    );

    setStatusMsg({
      type: "success",
      text: orderNum
        ? `Order ${orderNum} saved. Send the WhatsApp message to confirm.`
        : "Opening WhatsApp with your order summary.",
    });
  }

  async function handleCopyText() {
    const text = buildOrderReceipt();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setStatusMsg({ type: "success", text: "Order text copied." });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusMsg({ type: "error", text: "Could not copy automatically." });
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Shopping cart"
            className="fixed right-0 top-0 bottom-0 z-10 w-full max-w-md bg-white dark:bg-[#131c31] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#0f1f3d] text-white flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">
                  Your Cart ({totalItems})
                </h2>
                <p className="text-[11px] text-slate-300">
                  Combine items to pay one courier fee
                </p>
              </div>

              <div className="flex items-center gap-1">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    title="Clear cart"
                    className="p-2 rounded text-slate-300 hover:text-white"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close cart"
                  className="p-2 rounded text-slate-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Free / Bundle Delivery Progress */}
            {threshold > 0 && items.length > 0 && (
              <div className="px-5 py-2.5 bg-orange-50 dark:bg-slate-900 border-b border-orange-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                    <Truck className="w-3.5 h-3.5 text-[#ea580c]" />
                    {remaining > 0 ? (
                      <>
                        Add{" "}
                        <strong className="text-[#ea580c]">
                          {formatLKR(remaining)}
                        </strong>{" "}
                        more for Bundle Delivery Offer
                      </>
                    ) : (
                      <strong className="text-[#16a34a]">
                        Bundle Delivery Offer unlocked
                      </strong>
                    )}
                  </span>
                  <span className="text-slate-500 text-[11px]">
                    {progressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-orange-200/70 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full rounded-full bg-[#f97316] transition-all duration-300"
                  />
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {items.length === 0 ? (
                <div className="py-20 text-center space-y-2">
                  <ShoppingBag className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-700" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Your cart is empty
                  </p>
                  <p className="text-xs text-slate-500">
                    Add products to start your WhatsApp order.
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map(({ product, quantity }) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 py-3"
                      >
                        <ProductVisual
                          product={product}
                          size="sm"
                          showBadges={false}
                          className="w-14 h-14 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {product.name}
                          </p>
                          <p className="text-xs font-bold text-[#ea580c] mt-0.5">
                            {formatLKR(product.price * quantity)}
                          </p>
                        </div>

                        <div className="inline-flex items-center rounded-md border border-slate-300 dark:border-slate-700">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label="Remove one"
                            className="w-7 h-7 grid place-items-center hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label="Add one"
                            className="w-7 h-7 grid place-items-center hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Form */}
                  <div className="pt-2 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f1f3d] dark:text-slate-300">
                      Delivery Details
                    </h3>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name *"
                      aria-label="Your name"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2.5 text-sm focus:outline-none focus:border-[#f97316]"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone / WhatsApp number (07X XXX XXXX) *"
                      aria-label="Phone number"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2.5 text-sm focus:outline-none focus:border-[#f97316]"
                    />
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Delivery address & city *"
                      aria-label="Delivery address"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2.5 text-sm focus:outline-none focus:border-[#f97316]"
                    />
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional note (colour, landmark)"
                      aria-label="Order note"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#f97316]"
                    />
                  </div>
                </>
              )}

              {statusMsg && (
                <div
                  role="alert"
                  className={`rounded-lg px-3 py-2 text-xs font-medium border ${
                    statusMsg.type === "error"
                      ? "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900"
                      : "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900"
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5 bg-slate-50 dark:bg-slate-900/60">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Subtotal
                  </span>
                  <span className="text-xl font-extrabold text-[#ea580c]">
                    {formatLKR(subtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Cash on Delivery available &middot; Courier fee confirmed on
                  WhatsApp.
                </p>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleWhatsAppOrder}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#16a34a] hover:bg-[#15803d] disabled:opacity-60 text-white font-bold py-3 px-4 text-sm shadow transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {submitting ? "Saving order..." : "Order on WhatsApp"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyText}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold py-2.5 px-4 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16a34a]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy order text</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
