"use client";

import { useId, useState } from "react";
import { createDonation } from "@/server/actions/donations";
import { formatDonateButton, formatYenDigits } from "@/lib/donation-format";
import { cn } from "@/lib/utils";

export const PRESET_AMOUNTS = [1000, 3000, 5000, 10000, 30000, 50000];

type Designation = "GENERAL" | "LIFE_RELEASE" | "DRUPCHO";

export interface DonationFormDict {
  amount: string;
  customAmount: string;
  oneTime: string;
  monthly: string;
  name: string;
  nameOptional: string;
  email: string;
  processing: string;
  error: string;
  designation: string;
  designationGeneral: string;
  designationLifeRelease: string;
  designationDrupcho: string;
  designationUnitNote: string;
  prayerRequest: string;
  prayerRequestHint: string;
  donateButton: string;
  donateButtonMonthly: string;
}

interface DonationFormProps {
  locale: string;
  dict: DonationFormDict;
}

const field =
  "mt-2 w-full rounded-sm border border-charcoal-200 bg-white px-3 py-2.5 text-base text-charcoal-900 transition-colors placeholder:text-charcoal-400 focus-visible:border-gold-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold-500 sm:text-sm";
const label = "block text-sm tracking-wide text-charcoal-700";

// Design A (client PDF, 2026-10): designation tabs, a large amount, compact
// preset amounts, frequency radios, then donor details and a gold button.
export function DonationForm({ locale, dict }: DonationFormProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(5000);
  const [customAmount, setCustomAmount] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [recurring, setRecurring] = useState(false);
  const [designation, setDesignation] = useState<Designation>("GENERAL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const uid = useId();

  const amount =
    selectedAmount ?? (customAmount ? parseInt(customAmount, 10) || 0 : 0);

  const designations: { value: Designation; label: string }[] = [
    { value: "GENERAL", label: dict.designationGeneral },
    { value: "LIFE_RELEASE", label: dict.designationLifeRelease },
    { value: "DRUPCHO", label: dict.designationDrupcho },
  ];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (amount < 100) return;

    setLoading(true);
    setError("");

    const fd = new FormData(e.currentTarget);
    try {
      const result = await createDonation({
        email: fd.get("email") as string,
        amount,
        recurring,
        designation,
        donorName: (fd.get("donorName") as string) || undefined,
        message: (fd.get("message") as string) || undefined,
        locale,
      });

      if (result.success && result.url) {
        window.location.href = result.url;
      } else {
        setError(dict.error);
        setLoading(false);
      }
    } catch {
      setError(dict.error);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xl">
      {/* Designation — horizontal tabs with a gold underline */}
      <fieldset>
        <legend className="sr-only">{dict.designation}</legend>
        <div className="border-charcoal-200 flex justify-center border-b">
          {designations.map((d) => (
            <label
              key={d.value}
              className={cn(
                "has-[:focus-visible]:outline-gold-500 relative -mb-px flex-1 cursor-pointer border-b-2 px-2 py-3 text-center text-sm tracking-wide transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 sm:flex-none sm:px-6",
                designation === d.value
                  ? "border-gold-500 text-charcoal-900"
                  : "text-charcoal-500 hover:text-charcoal-800 border-transparent"
              )}
            >
              <input
                type="radio"
                name="designation"
                value={d.value}
                checked={designation === d.value}
                onChange={() => setDesignation(d.value)}
                className="sr-only"
              />
              {d.label}
            </label>
          ))}
        </div>
        <p
          className={cn(
            "text-charcoal-500 mt-3 min-h-5 text-center text-xs tracking-wide",
            designation === "GENERAL" && "invisible"
          )}
        >
          {dict.designationUnitNote}
        </p>
      </fieldset>

      {/* Selected amount */}
      <p
        aria-live="polite"
        className="font-heading text-navy-800 mt-6 text-center text-5xl font-semibold tracking-wide sm:text-6xl"
      >
        <span className="sr-only">{dict.amount}: </span>¥
        {amount > 0 ? formatYenDigits(amount) : "—"}
      </p>

      {/* Preset amounts */}
      <fieldset className="mt-8">
        <legend className="sr-only">{dict.amount}</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {PRESET_AMOUNTS.map((preset) => {
            const selected = selectedAmount === preset;
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={selected}
                className={cn(
                  "focus-visible:outline-gold-600 min-h-11 rounded-sm border px-4 text-sm tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                  selected
                    ? "border-gold-400 bg-gold-400 text-charcoal-900"
                    : "border-charcoal-200 text-charcoal-700 hover:border-gold-500 bg-white"
                )}
                onClick={() => {
                  setSelectedAmount(preset);
                  setCustomAmount("");
                  setShowCustom(false);
                }}
              >
                ¥{formatYenDigits(preset)}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Frequency + custom amount */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <fieldset className="flex items-center gap-6">
          <legend className="sr-only">
            {dict.oneTime} / {dict.monthly}
          </legend>
          {[
            { value: false, text: dict.oneTime },
            { value: true, text: dict.monthly },
          ].map((opt) => (
            <label
              key={String(opt.value)}
              className="text-charcoal-800 flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                type="radio"
                name="frequency"
                checked={recurring === opt.value}
                onChange={() => setRecurring(opt.value)}
                className="accent-gold-600 focus-visible:outline-gold-600 size-4 focus-visible:outline-2 focus-visible:outline-offset-2"
              />
              {opt.text}
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          aria-expanded={showCustom}
          aria-controls={`${uid}-custom`}
          onClick={() => {
            setShowCustom(true);
            setSelectedAmount(null);
          }}
          className={cn(
            "focus-visible:outline-gold-600 text-sm tracking-wide underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
            showCustom
              ? "text-charcoal-900 decoration-gold-500"
              : "text-charcoal-700 hover:text-charcoal-900"
          )}
        >
          ¥ {dict.customAmount}
        </button>
      </div>

      <div
        id={`${uid}-custom`}
        hidden={!showCustom}
        className="mx-auto mt-6 max-w-xs"
      >
        <label htmlFor="customAmount" className={label}>
          {dict.customAmount}
        </label>
        <div className="relative">
          <span className="text-charcoal-500 pointer-events-none absolute top-1/2 left-3 mt-1 -translate-y-1/2 text-sm">
            ¥
          </span>
          <input
            id="customAmount"
            type="number"
            inputMode="numeric"
            min={100}
            step={1}
            className={cn(field, "pl-7")}
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              setSelectedAmount(null);
            }}
            placeholder="100"
          />
        </div>
      </div>

      <div aria-hidden className="bg-gold-500 mx-auto mt-10 h-px w-12" />

      {/* Donor details */}
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className={label}>
            {dict.email}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="donorName" className={label}>
            {dict.name}
            <span className="text-charcoal-500">
              {locale === "ja"
                ? `（${dict.nameOptional}）`
                : ` (${dict.nameOptional})`}
            </span>
          </label>
          <input
            id="donorName"
            name="donorName"
            autoComplete="name"
            className={field}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className={label}>
            {dict.prayerRequest}
          </label>
          <p
            id={`${uid}-hint`}
            className="text-charcoal-500 mt-1 text-xs leading-relaxed"
          >
            {dict.prayerRequestHint}
          </p>
          <textarea
            id="message"
            name="message"
            rows={4}
            maxLength={500}
            aria-describedby={`${uid}-hint`}
            className={field}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-burgundy-500 mt-6 text-sm">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || amount < 100}
        className="bg-gold-400 tracking-heading-wide text-charcoal-900 hover:bg-gold-500 focus-visible:outline-charcoal-900 mt-10 flex min-h-14 w-full items-center justify-center rounded-md px-6 text-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? dict.processing
          : formatDonateButton(
              recurring ? dict.donateButtonMonthly : dict.donateButton,
              amount
            )}
      </button>
    </form>
  );
}
