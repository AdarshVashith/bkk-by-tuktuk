"use client";

import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import {
  Badge,
  Button,
  DateInput,
  Heading,
  Icon,
  Text,
  TextArea,
  TextInput,
} from "@/components/astryx";
import { Link, useRouter } from "@/i18n/navigation";
import { formatThb } from "@/lib/utils";
import { customerSchema, type CustomerInput } from "../schemas/booking";
import { launchRazorpayCheckout } from "./RazorpayButton";

export type BookingTour = {
  id: string;
  slug: string;
  title: string;
  priceMinor: number;
  durationHours: number;
};

type Slot = { id: string; startsAt: string; remaining: number };

const STEP_LABELS = [
  "Date & guests",
  "Your details",
  "Summary & payment",
  "Confirmation",
] as const;

const dateOf = (value: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(
    new Date(value),
  );

const timeOf = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

function ReceiptSerratedEdge({ position }: { position: "top" | "bottom" }) {
  return (
    <svg
      viewBox="0 0 360 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`block h-3 w-full ${position === "bottom" ? "rotate-180" : ""}`}
    >
      <path
        d="M0,14 L9,2 L18,14 L27,2 L36,14 L45,2 L54,14 L63,2 L72,14 L81,2 L90,14 L99,2 L108,14 L117,2 L126,14 L135,2 L144,14 L153,2 L162,14 L171,2 L180,14 L189,2 L198,14 L207,2 L216,14 L225,2 L234,14 L243,2 L252,14 L261,2 L270,14 L279,2 L288,14 L297,2 L306,14 L315,2 L324,14 L333,2 L342,14 L351,2 L360,14 Z"
        fill="#ffffff"
      />
      <path
        d="M0,14 L9,2 L18,14 L27,2 L36,14 L45,2 L54,14 L63,2 L72,14 L81,2 L90,14 L99,2 L108,14 L117,2 L126,14 L135,2 L144,14 L153,2 L162,14 L171,2 L180,14 L189,2 L198,14 L207,2 L216,14 L225,2 L234,14 L243,2 L252,14 L261,2 L270,14 L279,2 L288,14 L297,2 L306,14 L315,2 L324,14 L333,2 L342,14 L351,2 L360,14"
        fill="none"
        stroke="#d6d3d1"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

interface StepperRowProps {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  decreaseLabel: string;
  increaseLabel: string;
  onChange: (next: number) => void;
}

function GuestStepperRow({
  label,
  hint,
  value,
  min,
  max,
  decreaseLabel,
  increaseLabel,
  onChange,
}: StepperRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div className="flex flex-col">
        <Text weight="semibold" size="sm" className="!text-stone-900">
          {label}
        </Text>
        <Text size="xsm" color="secondary">
          {hint}
        </Text>
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          label={decreaseLabel}
          variant="secondary"
          size="sm"
          isIconOnly
          isDisabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          icon={<span className="text-base font-bold leading-none">−</span>}
        />
        <span
          aria-live="polite"
          className="w-7 text-center text-base font-bold tabular-nums text-stone-900"
        >
          {value}
        </span>
        <Button
          label={increaseLabel}
          variant="secondary"
          size="sm"
          isIconOnly
          isDisabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          icon={<span className="text-base font-bold leading-none">+</span>}
        />
      </div>
    </div>
  );
}

export function BookingFlow({
  tour,
  compact = false,
  inline = false,
  paymentEnabled = false,
  initialDate = "",
  initialGuests = 2,
  initialChildren = 0,
  onCheckoutStart,
}: {
  tour: BookingTour;
  compact?: boolean;
  inline?: boolean;
  paymentEnabled?: boolean;
  initialDate?: string;
  initialGuests?: number;
  initialChildren?: number;
  onCheckoutStart?: () => void;
}) {
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [date, setDate] = useState(initialDate);
  const [slotId, setSlotId] = useState("");
  const [adults, setAdults] = useState(initialGuests);
  const [children, setChildren] = useState(initialChildren);
  const guests = adults + children;
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [savedBookingId, setSavedBookingId] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [customer, setCustomer] = useState<CustomerInput | null>(null);
  const attempt = useRef<{ requestKey: string; accessToken: string } | null>(
    null,
  );
  const lock = useRef(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: { fullName: "", email: "", phone: "", specialRequests: "" },
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/availability?experienceId=${encodeURIComponent(tour.id)}`, {
      signal: controller.signal,
    })
      .then(async (r) => {
        const body = (await r.json()) as {
          data: Slot[];
          error: { message: string };
        };
        if (!r.ok) throw new Error(body.error.message);
        return body.data as Slot[];
      })
      .then(setSlots)
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [tour.id, retry]);

  const availableDates = [
    ...new Set(
      slots.filter((s) => s.remaining >= guests).map((s) => dateOf(s.startsAt)),
    ),
  ];

  const selected = slots.find(
    (s) =>
      s.id === slotId && dateOf(s.startsAt) === date && s.remaining >= guests,
  );

  const perPersonPrice = formatThb(tour.priceMinor / 100);
  const total = formatThb((tour.priceMinor * guests) / 100);
  const partyLabel = `${adults} ${adults === 1 ? "adult" : "adults"}${
    children > 0
      ? `, ${children} ${children === 1 ? "child" : "children"}`
      : ""
  }`;

  function continueSelection() {
    if (!selected) {
      setError("Choose an available date and departure time.");
      return;
    }
    setError("");
    if (compact) {
      router.push(
        `/booking?experience=${tour.slug}&date=${date}&guests=${adults}&children=${children}`,
      );
    } else {
      setStep(2);
    }
  }

  async function reserveAndPay() {
    if (!selected || !customer || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setPaymentStatus("");

    const release = () => {
      setBusy(false);
      lock.current = false;
    };

    try {
      let bookingId = savedBookingId;

      if (!bookingId) {
        if (!attempt.current) {
          attempt.current = {
            requestKey: crypto.randomUUID(),
            accessToken: Array.from(
              crypto.getRandomValues(new Uint8Array(32)),
              (b) => b.toString(16).padStart(2, "0"),
            ).join(""),
          };
        }

        const response = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...customer,
            specialRequests: [
              children
                ? `Party includes ${adults} ${adults === 1 ? "adult" : "adults"} and ${children} ${children === 1 ? "child" : "children"}.`
                : "",
              customer.specialRequests,
            ]
              .filter(Boolean)
              .join("\n"),
            ...attempt.current,
            experienceId: tour.id,
            availabilityId: selected.id,
            guests,
          }),
        });
        const result = (await response.json()) as {
          data: { id: string };
          error: { code?: string; message: string };
        };
        if (!response.ok) {
          if (result.error.code === "UNAVAILABLE") {
            setStep(1);
            setSlotId("");
            setRetry((r) => r + 1);
            attempt.current = null;
          }
          throw new Error(result.error.message);
        }
        bookingId = result.data.id as string;
        setSavedBookingId(bookingId);
      }

      if (!paymentEnabled) {
        router.push(`/booking/confirmation/${bookingId}`);
        return;
      }

      // Close any surrounding modal/drawer so native <dialog> inertness never blocks Razorpay
      onCheckoutStart?.();

      await launchRazorpayCheckout({
        bookingId,
        onStatus: setPaymentStatus,
        onDone: release,
        onDismiss: (savedId) => {
          if (onCheckoutStart) {
            router.push(`/booking/confirmation/${savedId}`);
            router.refresh();
          }
        },
        onSuccess: (confirmedId) => {
          router.push(`/booking/confirmation/${confirmedId}`);
          router.refresh();
        },
      });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not save your reservation. Please try again.",
      );
      release();
    }
  }

  return (
    <section
      id="book"
      className={
        inline
          ? "booking-panel"
          : "booking-panel rounded-3xl border border-stone-200/90 bg-white p-6 shadow-md sm:p-8"
      }
      aria-label="Book this experience"
    >
      {/* Inline Compact Progress Header */}
      {inline && (
        <div className="mb-4" aria-live="polite">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#004c9e]">
            Step {step} of 4 · {STEP_LABELS[step - 1]}
          </span>
          <progress
            className="mt-2 block h-1.5 w-full accent-[#004c9e]"
            aria-label="Booking progress"
            max={4}
            value={step}
          />
        </div>
      )}

      {/* Full Multi-Step Stepper */}
      {!compact && !inline && (
        <ol
          className="mb-7 grid grid-cols-4 gap-2 border-b border-stone-200/80 pb-5"
          aria-label="Booking progress"
        >
          {STEP_LABELS.map((label, i) => {
            const index = i + 1;
            const isCurrent = step === index;
            const isDone = step > index;

            return (
              <li
                key={label}
                aria-current={isCurrent ? "step" : undefined}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isCurrent
                      ? "bg-[#004c9e] text-white shadow-sm"
                      : isDone
                        ? "bg-amber-100 text-[#7a3900]"
                        : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {isDone ? "✓" : index}
                </span>
                <span
                  className={`hidden text-xs sm:block ${
                    isCurrent
                      ? "font-semibold text-[#004c9e]"
                      : "text-stone-500"
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {/* Tour Header & Price */}
      <div className="mb-6 flex flex-col gap-2 border-b border-stone-100 pb-5">
        {!inline && (
          <div className="w-fit">
            <Badge label="Private TukTuk Experience" variant="orange" />
          </div>
        )}
        <Heading level={2} weight="bold" className="!text-2xl !text-[#112c4a]">
          {compact ? "Reserve Your Ride" : tour.title}
        </Heading>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-2xl font-bold text-[#004c9e]">
            {perPersonPrice}
          </span>
          <Text size="sm" color="secondary">
            per person · {tour.durationHours} hours
          </Text>
        </div>
      </div>

      {/* STEP 1: Date, Time & +- Guest Steppers */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="divide-y divide-stone-200/80 overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/70">
            <GuestStepperRow
              label="Guests"
              hint="Adults (ages 13+)"
              value={adults}
              min={1}
              max={12 - children}
              decreaseLabel="Decrease guests"
              increaseLabel="Increase guests"
              onChange={(next) => {
                setAdults(next);
                setSlotId("");
              }}
            />
            <GuestStepperRow
              label="Children"
              hint="Ages 2–12"
              value={children}
              min={0}
              max={12 - adults}
              decreaseLabel="Decrease children"
              increaseLabel="Increase children"
              onChange={(next) => {
                setChildren(next);
                setSlotId("");
              }}
            />
          </div>

          <div className="space-y-4">
            <DateInput
              size="lg"
              label="Tour date"
              width="100%"
              value={(date || undefined) as ISODateString | undefined}
              isDisabled={loading || !availableDates.length}
              min={availableDates[0] as ISODateString | undefined}
              max={availableDates.at(-1) as ISODateString | undefined}
              dateConstraints={[
                (day) =>
                  availableDates.includes(
                    `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`,
                  ),
              ]}
              onChange={(value) => {
                setDate(value ?? "");
                setSlotId("");
              }}
            />

            {/* Available Departure Times shown directly below Tour Date */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Text weight="semibold" size="sm" className="!text-stone-900">
                  Departure time
                </Text>
                {date && (
                  <Text size="xsm" color="secondary">
                    Bangkok time (UTC+7)
                  </Text>
                )}
              </div>

              {!date ? (
                <p className="rounded-xl border border-dashed border-stone-200 bg-stone-50/70 px-4 py-3 text-sm text-stone-500">
                  Select a tour date above to view available departure times.
                </p>
              ) : (
                <div
                  role="radiogroup"
                  aria-label="Departure time"
                  className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
                >
                  {slots
                    .filter((s) => dateOf(s.startsAt) === date)
                    .map((s) => {
                      const hasCapacity = s.remaining >= guests;
                      const isChosen = slotId === s.id && hasCapacity;

                      return (
                        <button
                          key={s.id}
                          type="button"
                          role="radio"
                          aria-checked={isChosen}
                          disabled={!hasCapacity}
                          onClick={() => setSlotId(s.id)}
                          className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-start transition-all ${
                            isChosen
                              ? "border-[#004c9e] bg-[#eef5fc] text-[#004c9e] ring-2 ring-[#004c9e]/20"
                              : hasCapacity
                                ? "border-stone-200 bg-white text-stone-900 hover:border-[#004c9e]/60 hover:bg-stone-50"
                                : "cursor-not-allowed border-stone-200/70 bg-stone-100/70 text-stone-400"
                          }`}
                        >
                          <span className="text-sm font-bold tabular-nums">
                            {timeOf(s.startsAt)}
                          </span>
                          <span className="text-[11px]">
                            {hasCapacity
                              ? `${s.remaining} seats left`
                              : s.remaining === 0
                                ? "Sold out"
                                : `Only ${s.remaining} left`}
                          </span>
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          </div>

          {!loading && !availableDates.length && (
            <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
              No available departures for {guests} guests. Try reducing your
              group size.
            </p>
          )}

          <div className="flex items-center gap-1.5 text-xs text-stone-500">
            <Icon icon="clock" size="xsm" />
            <span>All departures use Bangkok time (UTC+7).</span>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#eef5fc] px-4 py-3.5">
            <div className="flex flex-col">
              <Text weight="semibold" size="sm" className="!text-[#112c4a]">
                Total for {guests} {guests === 1 ? "guest" : "guests"}
              </Text>
              <Text size="xsm" color="secondary">
                {guests} × {perPersonPrice}
              </Text>
            </div>
            <strong className="text-xl font-bold text-[#004c9e]">
              {total}
            </strong>
          </div>

          <Button
            label={compact ? "Book Now" : "Continue to your details"}
            variant="primary"
            size="lg"
            width="100%"
            onClick={continueSelection}
            isDisabled={!selected || loading}
            endContent={<Icon icon="chevronRight" size="sm" />}
          />
        </div>
      )}

      {/* STEP 2: Customer Details */}
      {step === 2 && (
        <form
          onSubmit={handleSubmit((data) => {
            setCustomer(data);
            setStep(3);
            setError("");
          })}
          noValidate
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Controller
                control={control}
                name="fullName"
                render={({ field }) => (
                  <TextInput
                    label="Full name"
                    type="text"
                    size="lg"
                    width="100%"
                    isRequired
                    autoComplete="name"
                    placeholder="e.g. Somchai Prasert"
                    value={field.value}
                    onChange={field.onChange}
                    status={
                      errors.fullName
                        ? { type: "error", message: errors.fullName.message }
                        : undefined
                    }
                  />
                )}
              />
            </div>

            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <TextInput
                  label="Email"
                  type="email"
                  size="lg"
                  width="100%"
                  isRequired
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={field.value}
                  onChange={field.onChange}
                  status={
                    errors.email
                      ? { type: "error", message: errors.email.message }
                      : undefined
                  }
                />
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field }) => (
                <TextInput
                  label="Phone with country code"
                  type="tel"
                  size="lg"
                  width="100%"
                  isRequired
                  autoComplete="tel"
                  placeholder="+66812345678"
                  value={field.value}
                  onChange={field.onChange}
                  status={
                    errors.phone
                      ? { type: "error", message: errors.phone.message }
                      : undefined
                  }
                />
              )}
            />

            <div className="sm:col-span-2">
              <Controller
                control={control}
                name="specialRequests"
                render={({ field }) => (
                  <TextArea
                    label="Special requests"
                    isOptional
                    size="md"
                    rows={3}
                    placeholder="Hotel pickup address, dietary needs, or accessibility requests"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    status={
                      errors.specialRequests
                        ? {
                            type: "error",
                            message: errors.specialRequests.message,
                          }
                        : undefined
                    }
                  />
                )}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-stone-200 pt-4">
            <Button
              label="Back"
              variant="ghost"
              size="md"
              icon={<Icon icon="chevronLeft" size="sm" />}
              onClick={() => {
                setStep(1);
                setError("");
              }}
            />
            <Button
              label="Review booking"
              type="submit"
              variant="primary"
              size="lg"
              endContent={<Icon icon="chevronRight" size="sm" />}
            />
          </div>
        </form>
      )}

      {/* STEP 3: Combined Paper Receipt Billing Slip & Inline Payment */}
      {step === 3 && (
        <div className="space-y-5">
          {/* Paper Receipt / Billing Slip on Contrasting Stone Tray */}
          <div className="rounded-2xl border border-stone-200/90 bg-[#edeae2] p-3.5 sm:p-4">
            <div className="drop-shadow-[0_4px_12px_rgba(17,44,74,0.10)]">
              <ReceiptSerratedEdge position="top" />

              <div className="border-x border-stone-300/80 bg-white px-5 py-5">
              {/* Receipt Header */}
              <div className="flex items-center justify-between border-b border-dashed border-stone-300 pb-3.5">
                <div className="flex flex-col">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#004c9e]">
                    BKK by TukTuk · Billing Slip
                  </span>
                  <span className="text-xs text-stone-500">
                    Bangkok Private Tour Receipt
                  </span>
                </div>
                <span className="rounded-full border border-dashed border-amber-400 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  {paymentEnabled ? "Ready to pay" : "Hold"}
                </span>
              </div>

              {/* Itemized Rows */}
              <dl className="divide-y divide-dashed divide-stone-200 text-sm">
                <div className="flex items-start justify-between gap-3 py-3">
                  <dt className="text-stone-500">Departure</dt>
                  <dd className="text-end font-medium tabular-nums text-stone-900">
                    {date} · {selected && timeOf(selected.startsAt)} (BKK)
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-3 py-3">
                  <dt className="text-stone-500">Guest</dt>
                  <dd className="text-end font-medium text-stone-900">
                    <span className="block">{customer?.fullName}</span>
                    <span className="block text-xs text-stone-500">
                      {customer?.email}
                    </span>
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-3 py-3">
                  <dt className="text-stone-500">Price breakdown</dt>
                  <dd className="text-end font-medium tabular-nums text-stone-900">
                    <span className="block">{partyLabel}</span>
                    <span className="block text-xs text-stone-500">
                      {guests} × {perPersonPrice} = {total}
                    </span>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="text-stone-500">Booking &amp; service fees</dt>
                  <dd className="font-medium tabular-nums text-stone-900">
                    ฿0
                  </dd>
                </div>
              </dl>

              {/* Total Due Strip */}
              <div className="mt-1 flex items-center justify-between border-t-2 border-stone-800 pt-3.5">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-stone-700">
                  Amount Due
                </span>
                <span className="text-2xl font-extrabold tabular-nums text-[#004c9e]">
                  {total}
                </span>
              </div>
            </div>

            <ReceiptSerratedEdge position="bottom" />
            </div>
          </div>

          {/* Beautified Reassurance Callout */}
          <div className="flex items-start gap-3 rounded-2xl border border-sky-200/80 bg-[#eef5fc]/75 px-4 py-3.5 text-sm text-[#112c4a]">
            <Icon
              icon={paymentEnabled ? "success" : "info"}
              size="sm"
              color="accent"
              className="mt-0.5 shrink-0"
            />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold">
                {paymentEnabled
                  ? "Instant confirmation via Razorpay"
                  : "Flexible reservation hold"}
              </span>
              <span className="text-xs leading-relaxed text-stone-600">
                {paymentEnabled
                  ? "Your departure slot and rate are locked in securely as soon as Razorpay checkout completes."
                  : "No card is charged today. Save your reservation and our Bangkok crew will reach out to confirm payment."}
              </span>
            </div>
          </div>

          {/* Inline Payment / Checkout Status (stays inside the same flow) */}
          {paymentStatus && (
            <div
              role="status"
              className="flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950"
            >
              <span>{paymentStatus}</span>
              {savedBookingId && (
                <Link
                  href={`/booking/confirmation/${savedBookingId}`}
                  className="w-fit text-xs font-semibold text-[#004c9e] underline"
                >
                  View reservation details →
                </Link>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-stone-200 pt-4">
            <Button
              label="Back"
              variant="ghost"
              size="md"
              isDisabled={busy || Boolean(savedBookingId)}
              icon={<Icon icon="chevronLeft" size="sm" />}
              onClick={() => {
                setStep(2);
                setError("");
              }}
            />
            <Button
              label={
                busy
                  ? paymentEnabled
                    ? "Opening Razorpay…"
                    : "Saving reservation…"
                  : paymentEnabled
                    ? savedBookingId
                      ? "Retry Razorpay payment"
                      : "Pay securely with Razorpay"
                    : "Reserve — payment pending"
              }
              variant="primary"
              size="lg"
              isLoading={busy}
              onClick={reserveAndPay}
              isDisabled={busy}
              endContent={
                !busy ? <Icon icon="chevronRight" size="sm" /> : undefined
              }
            />
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span>{error}</span>
          {step === 1 && (
            <Button
              label="Refresh"
              variant="ghost"
              size="sm"
              onClick={() => {
                setError("");
                setLoading(true);
                setRetry((r) => r + 1);
              }}
            />
          )}
        </div>
      )}
    </section>
  );
}
