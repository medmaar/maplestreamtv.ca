import type { Metadata } from "next";
import Image from "next/image";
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
    <main className="px-4 py-[clamp(24px,6vw,72px)]">
      <section aria-labelledby="paypal-title" className="mx-auto max-w-[560px] rounded-[22px] border border-[#303444] bg-[#181c29] p-[clamp(20px,6vw,36px)] shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 id="paypal-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Pay with PayPal</h1>
          <Image src="/paypal-lockup.svg" alt="PayPal logo" width={104} height={52} unoptimized className="rounded-[10px] bg-white" />
        </div>
        <Suspense fallback={<p className="mt-4 text-gray-300">Loading payment instructions…</p>}>
          <PayPalInstructions />
        </Suspense>
      </section>
    </main>
  );
}
