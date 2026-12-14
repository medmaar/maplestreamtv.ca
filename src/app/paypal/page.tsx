import type { Metadata } from "next";
import { Suspense } from "react";
import PayPalInstructions from "./PayPalInstructions";

export const metadata: Metadata = {
  title: "Pay with PayPal",
  description: "PayPal payment instructions for your MapleStreamTV invoice.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/paypal" },
};

export default function PayPalPage() {
  return (
    <main className="px-4 py-16 sm:py-24">
      <section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#181c29] p-6 shadow-xl sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Pay with PayPal</h1>
        <Suspense fallback={<p className="mt-4 text-gray-300">Loading payment instructions…</p>}>
          <PayPalInstructions />
        </Suspense>
      </section>
    </main>
  );
}
