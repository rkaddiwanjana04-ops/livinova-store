"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How do I place an order?",
    a: "Add the items you want to your cart, enter your name, phone number, and delivery address, and tap Order on WhatsApp. Your order list opens directly in WhatsApp so we can confirm stock and courier fees.",
  },
  {
    q: "How long does delivery take?",
    a: "Colombo & suburbs usually arrive within 1–2 working days. Outstation deliveries across Sri Lanka take 2–4 working days.",
  },
  {
    q: "How much is the delivery charge?",
    a: "Standard courier charges usually start from Rs. 350–450 depending on total parcel weight and location. Ordering multiple items together ships under one combined fee.",
  },
  {
    q: "Do you offer Cash on Delivery?",
    a: "Yes. Both Cash on Delivery and Bank Transfer are available islandwide.",
  },
];

export function SocialProofSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800 bg-[#f7f7f7] dark:bg-[#141414]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
            Delivery &amp; Ordering
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md">
            No account creation or card forms needed. Confirm stock, colour, and
            exact delivery fee directly with our team on WhatsApp before we
            dispatch your parcel.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 py-4 text-left text-sm sm:text-base font-medium text-zinc-900 dark:text-white hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-zinc-900 dark:text-white" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
