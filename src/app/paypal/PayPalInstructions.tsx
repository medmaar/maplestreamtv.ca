"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { devicePrices } from "../ca/[plan]/planPricing";

const paypalEmail = "jerrd.politch@outlook.com";
const invoiceAmounts = new Set([
  "9", "18", "27", "29", "36", "39", "45", "49", "50", "69",
  "75", "89", "99", "105", "120", "135", "140", "175", "180", "225",
]);
const monthPlans: Record<string, string> = {
  "1": "1-month",
  "3": "3-months",
  "6": "6-months",
  "12": "12-months",
};

export default function PayPalInstructions() {
  const params = useSearchParams();
  const single = (name: string) => {
    const values = params.getAll(name);
    return values.length === 1 ? values[0] : "";
  };
  const fromInvoice = params.has("amountUsd");
  const quotedAmount = single("amountUsd");
  const months = single("months");
  const plan = fromInvoice && Object.hasOwn(monthPlans, months) ? monthPlans[months] : single("plan");
  const devices = single("devices");
  const deviceCount = /^(?:[1-9]|10)$/.test(devices) ? Number(devices) : 0;
  const prices = plan && Object.prototype.hasOwnProperty.call(devicePrices, plan)
    ? devicePrices[plan]
    : undefined;
  const amount = fromInvoice
    ? (invoiceAmounts.has(quotedAmount) ? Number(quotedAmount) : undefined)
    : prices?.[deviceCount - 1];

  return amount === undefined ? (
    <>
      <p className="mt-4 text-gray-300">Open the PayPal link in your invoice to see the amount for your plan.</p>
      <Link href="/ca/contact" className="mt-5 inline-block font-semibold text-white underline underline-offset-4">
        Contact support
      </Link>
    </>
  ) : (
    <>
      <p className="mt-[22px] text-4xl font-extrabold tracking-tight">
        ${amount} <span className="text-base tracking-normal text-[#c8ccda]">USD</span>
      </p>
      {prices && deviceCount > 0 && (
        <p className="mt-1 text-sm text-[#c8ccda]">
          {plan.replace("-", " ")} · {deviceCount} {deviceCount === 1 ? "device" : "devices"}
        </p>
      )}
      <p className="mt-6 text-gray-200">
        Follow the first three steps to pay with PayPal, then send us your payment confirmation.
      </p>
      <ol className="mb-6 mt-3 list-decimal border-t border-[#303444] pl-[30px] [&>li]:border-b [&>li]:border-[#303444] [&>li]:py-3 [&>li]:pl-[5px] marker:font-extrabold marker:text-[#ff6069]">
        <li>
          Send the payment to{" "}
          <a className="block break-words font-bold underline underline-offset-4" href={`mailto:${paypalEmail}`}>
            {paypalEmail}
          </a>
        </li>
        <li>Send the payment only as <strong>Friends &amp; Family</strong>.</li>
        <li>Do not write <strong>IPTV</strong> in the payment note.</li>
        <li>
          Reply to your invoice email with a screenshot of your PayPal payment confirmation or transaction
          so we can activate your subscription.
        </li>
      </ol>
      <a
        href="https://www.paypal.com/myaccount/transfer/homepage"
        className="block rounded-full bg-[#cf1028] px-5 py-[13px] text-center font-extrabold text-white transition hover:bg-[#b90e23] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Open PayPal
      </a>
    </>
  );
}
