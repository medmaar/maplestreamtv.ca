"use client";
import { useEffect, useRef, useState } from "react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { celebrate } from "../../../components/Celebrate";

const WORKER_URL = "https://iptv-trial-maplestreamtv.medmaar.workers.dev";

const deviceTypes = [
  "Firestick",
  "Android TV Box",
  "Smart TV (Samsung/LG)",
  "Apple TV",
  "iPhone/iPad",
  "Android Phone",
  "MAG Box",
  "Windows PC",
  "Mac",
  "Other",
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "12px",
  padding: "12px 16px",
  color: "#fff",
  fontSize: "14px",
  outline: "none",
};

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
};
declare global {
  interface Window { turnstile?: TurnstileApi }
}

export default function FreeTrialForm() {
  const [form, setForm] = useState({ full_name: "", email: "", device: "", message: "" });
  const [phone, setPhone] = useState<string | undefined>("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  // Cloudflare Turnstile (bot check). The site key comes from the trial worker, so the widget
  // only appears once it is switched on there.
  const [siteKey, setSiteKey] = useState("");
  const [token, setToken] = useState("");
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);

  useEffect(() => {
    fetch(`${WORKER_URL}/trial-config`)
      .then((r) => r.json())
      .then((d) => setSiteKey(String(d.turnstile_sitekey || "")))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!siteKey) return;
    const render = () => {
      if (!window.turnstile || !widgetRef.current || widgetId.current) return;
      widgetId.current = window.turnstile.render(widgetRef.current, {
        sitekey: siteKey,
        theme: "dark",
        callback: (t: string) => setToken(t),
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };
    if (window.turnstile) { render(); return; }
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = render;
    document.head.appendChild(s);
  }, [siteKey]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Only an email or a phone number is needed; everything else is optional.
    if (!form.email.trim() && (phone || "").replace(/\D/g, "").length < 7) {
      setErrorMsg("Please enter your email address or WhatsApp number so we can send you your free trial login.");
      setStatus("error");
      return;
    }
    if (siteKey && !token) {
      setErrorMsg("Please complete the security check below, then try again.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:     form.full_name.trim(),
          email:    form.email.trim(),
          device:   form.device || "Not specified",
          whatsapp: phone || "",
          notes:    form.message || "",
          country:  "Canada",
          turnstile_token: token,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (data.message) setErrorMsg(String(data.message));
        throw new Error(data.error || data.code || "Worker error");
      }

      setStatus("success");
      if (data.via === "whatsapp") celebrate("trialWhatsapp");
      else celebrate("trial", form.email);
      setForm({ full_name: "", email: "", device: "", message: "" });
      setPhone("");
    } catch (err) {
      console.error("Trial error:", err);
      setStatus("error");
      // A token can only be used once: get a fresh one for the next try.
      if (window.turnstile && widgetId.current) { window.turnstile.reset(widgetId.current); setToken(""); }
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">

      {/* Success: the full-screen celebration (components/Celebrate) replaces the old inline message. */}

      {/* Error */}
      {status === "error" && (
        <div
          className="rounded-2xl px-4 py-3 text-sm font-medium"
          style={{ background: "rgba(253,3,34,0.1)", border: "1px solid rgba(253,3,34,0.3)", color: "#ff6b6b" }}
        >
          {errorMsg || "Something went wrong sending your request. Please try again, or message us on WhatsApp and we'll set up your trial."}
        </div>
      )}

      {/* Full Name */}
      <div>
        <label className="block text-sm text-gray-400 mb-1.5">
          Full Name
        </label>
        <input
          type="text"
          name="full_name"
          placeholder="Your full name"
          value={form.full_name}
          onChange={handleChange}
          style={inputStyle}
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm text-gray-400 mb-1.5">
          Email Address
        </label>
        <input
          type="email"
          name="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          style={inputStyle}
        />
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm text-gray-400 mb-1.5">
          Phone / WhatsApp{" "}
        </label>
        <div className="phone-input-wrapper">
          <PhoneInput
            defaultCountry="CA"
            value={phone}
            onChange={setPhone}
            international
            countryCallingCodeEditable={false}
            placeholder="Enter phone number"
          />
        </div>
      </div>

      {/* Device */}
      <div>
        <label className="block text-sm text-gray-400 mb-1.5">
          Device Type
        </label>
        <select
          name="device"
          value={form.device}
          onChange={handleChange}
          style={{ ...inputStyle, cursor: "pointer", backgroundColor: "#111827" }}
        >
          <option value="" style={{ backgroundColor: "#111827", color: "#fff" }}>Select your device</option>
          {deviceTypes.map((d) => (
            <option key={d} value={d} style={{ backgroundColor: "#111827", color: "#fff" }}>{d}</option>
          ))}
        </select>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm text-gray-400 mb-1.5">
          Notes / Message{" "}
        </label>
        <textarea
          name="message"
          placeholder="Any special requests or questions?"
          value={form.message}
          onChange={handleChange}
          rows={3}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </div>

      {siteKey && <div ref={widgetRef} className="flex justify-center" />}

      <button
        type="submit"
        disabled={status === "loading" || status === "success"}
        className="w-full text-white py-4 rounded-2xl font-bold text-base transition-all hover:brightness-110 disabled:opacity-60"
        style={{ background: "#fd0322" }}
      >
        {status === "loading" ? "Activating trial…" : status === "success" ? "✅ Trial Sent!" : "Get My Free Trial →"}
      </button>

      <p className="text-center text-gray-600 text-xs">
        Secure · Login credentials sent to your email automatically
      </p>
    </form>
  );
}
