"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { devicePrices } from "../ca/[plan]/planPricing";

const paypalEmail = "jerrd.politch@outlook.com";

export default function PayPalInstructions() {
  const params = useSearchParams();
  const plans = params.getAll("plan");
  const deviceCounts = params.getAll("devices");
  const plan = plans.length === 1 ? plans[0] : undefined;
  const devices = deviceCounts.length === 1 ? deviceCounts[0] : undefined;
  const deviceCount = typeof devices === "string" && /^[1-9]\d*$/.test(devices) ? Number(devices) : 0;
  const prices = plan && Object.prototype.hasOwnProperty.call(devicePrices, plan)
    ? devicePrices[plan]
    : undefined;
  const amount = prices?.[deviceCount - 1];

  return amount === undefined ? (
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
            {plan?.replace("-", " ")} · {deviceCount} {deviceCount === 1 ? "device" : "devices"}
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
  );
}
