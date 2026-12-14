import type { Metadata } from "next";
import Link from "next/link";
import { devicePrices } from "../ca/[plan]/planPricing";

export const runtime = "edge";

export const metadata: Metadata = {
  title: "Pay with PayPal",
  description: "PayPal payment instructions for your MapleStreamTV invoice.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/paypal" },
};

const paypalEmail = "jerrd.politch@outlook.com";

export default async function PayPalPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string | string[]; devices?: string | string[] }>;
}) {
  const { plan, devices } = await searchParams;
  const deviceCount = typeof devices === "string" && /^[1-9]\d*$/.test(devices) ? Number(devices) : 0;
  const prices = typeof plan === "string" && Object.hasOwn(devicePrices, plan)
    ? devicePrices[plan]
    : undefined;
  const amount = prices?.[deviceCount - 1];

  return (
    <main className="px-4 py-16 sm:py-24">
      <section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#181c29] p-6 shadow-xl sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Pay with PayPal</h1>
        {amount === undefined ? (
          <>
            <p className="mt-4 text-gray-300">Open the PayPal link in your invoice to see the amount for your plan.</p>
            <Link href="/ca/contact" className="mt-5 inline-block font-semibold text-white underline underline-offset-4">
              Contact support
            </Link>
          </>
        ) : (
          <>
            <dl className="my-6 space-y-4 rounded-2xl border border-white/10 bg-[#10131e] p-5">
              <div>
                <dt className="text-sm text-gray-300">Amount</dt>
                <dd className="text-3xl font-extrabold">${amount} USD</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-300">Plan</dt>
                <dd className="font-semibold">
                  {String(plan).replace("-", " ")} · {deviceCount} {deviceCount === 1 ? "device" : "devices"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-gray-300">PayPal recipient</dt>
                <dd className="break-words font-semibold">
                  <a className="underline underline-offset-4" href={`mailto:${paypalEmail}`}>{paypalEmail}</a>
                </dd>
              </div>
            </dl>
            <div className="space-y-3 text-gray-200">
              <p>Please send the payment via <strong>Friends &amp; Family</strong>.</p>
              <p><strong>Important:</strong> Please do not mention IPTV in the payment note.</p>
            </div>
            <a
              href="https://www.paypal.com/myaccount/transfer/homepage"
              className="mt-7 block rounded-full bg-red-600 px-5 py-3 text-center font-bold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Open PayPal
            </a>
          </>
        )}
      </section>
    </main>
  );
}
