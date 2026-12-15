"use client";
import { useState, useRef } from "react";
import {
  Selector,
  Button,
  Card,
  Heading,
  Text,
  TextInput,
  TextArea,
  Divider,
} from "@/components/astryx";
import { DateInput } from "@astryxdesign/core/DateInput";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import { quote, capacity, type Tour } from "./rules";
import { useRouter } from "@/i18n/navigation";
export function Enquire({
  tour,
  windowDates,
  used,
  zh,
}: {
  tour: Tour;
  windowDates: string[];
  used: Record<string, number>;
  zh: boolean;
}) {
  const [party, setParty] = useState([2, 0, 0]);
  const [a, c, i] = party;
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [details, show] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const id = useRef("");
  const router = useRouter();
  const { vehicles, amount, pending } = quote(tour, a, c, i);
  const available = (d: string) =>
    tour.times.filter(
      (t) => capacity(tour, d, t) - (used[d + " " + t] ?? 0) >= vehicles,
    );
  const labels = zh
    ? ["成人 12+", "儿童 4–11", "婴儿 0–3 · 免费"]
    : ["Adults · 12+", "Children · 4–11", "Infants · 0–3 · Free"];
  async function submit(form: FormData) {
    if (
      ["name", "email", "phone", "country", "pickup"].some(
        (key) => !fields[key]?.trim(),
      )
    ) {
      setError(
        zh ? "请填写所有必填项。" : "Please fill in all required fields.",
      );
      return;
    }
    if (!/^\+[1-9]\d{6,14}$/.test(fields.phone)) {
      setError(
        zh
          ? "请输入含国际区号的电话号码。"
          : "Include the country code, for example +66812345678.",
      );
      return;
    }
    setBusy(true);
    setError("");
    id.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(form),
          id: id.current,
          slug: tour.slug,
          date,
          time,
          adults: a,
          children: c,
          infants: i,
        }),
      });
      const data = (await response.json()) as { error?: string; id?: string };
      if (!response.ok) throw Error(data.error);
      router.push("/enquiry/" + data.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again");
      setBusy(false);
    }
  }
  return (
    <section id="availability" className="scroll-mt-24 mb-20 lg:mb-0 ">
      <Card padding={5} elevation="low">
        <div className="space-y-5">
          <Heading level={2} className="text-2xl! font-bold! text-[#004c9e]!">
            {zh ? "查询可订日期" : "Check Availability"}
          </Heading>
          <Text as="p" display="block">
            {zh ? "每人起价" : "From"}{" "}
            <strong className="text-2xl">
              ฿{tour.price.toLocaleString("en-US")}
            </strong>{" "}
            {zh ? "· 最低按两人收费" : "per person · Min. 2 guests"}
          </Text>
          <Divider />
          <div hidden={details} className="space-y-4">
            {labels.map((label, j) => (
              <Selector
                key={label}
                label={label}
                size="lg"
                width="100%"
                value={String(party[j])}
                options={Array.from({ length: j ? 13 : 12 }, (_, n) => ({
                  label: String(n + (j ? 0 : 1)),
                  value: String(n + (j ? 0 : 1)),
                }))}
                onChange={(v) => {
                  setParty(party.map((p, k) => (k === j ? Number(v) : p)));
                  setTime("");
                  setDate("");
                }}
              />
            ))}
            <DateInput
              label={zh ? "日期" : "Tour date"}
              size="lg"
              width="100%"
              min={windowDates[0] as ISODateString}
              max={windowDates[1] as ISODateString}
              value={(date || undefined) as ISODateString | undefined}
              dateConstraints={[
                (d) =>
                  available(new Intl.DateTimeFormat("en-CA").format(d)).length >
                  0,
              ]}
              onChange={(v) => {
                setDate(v ?? "");
                setTime("");
              }}
            />
            <Selector
              label={zh ? "曼谷出发时间" : "Departure time · Bangkok"}
              size="lg"
              width="100%"
              hasClear
              isDisabled={!date}
              value={time || null}
              options={
                date ? available(date).map((t) => ({ label: t, value: t })) : []
              }
              onChange={(v) => setTime(v ?? "")}
            />
            <Text as="p" display="block" size="sm">
              {windowDates.join(" → ")}
            </Text>
          </div>
          <Card variant="muted" padding={4}>
            {details && (
              <Text as="p" display="block">
                {date} · {time} · {a + c + i} {zh ? "人" : "guests"}
              </Text>
            )}
            {vehicles} TukTuk · {zh ? "预计" : "Estimate"}{" "}
            <strong>฿{amount.toLocaleString("en-US")}</strong>
            {pending && (
              <Text as="p" display="block">
                {zh ? "另加儿童费用，待确认" : "+ child fare to be confirmed"}
              </Text>
            )}
          </Card>
          {!details ? (
            <Button
              label={zh ? "查询可订日期" : "Check Availability"}
              variant="primary"
              width="100%"
              size="lg"
              isDisabled={!date || !time || !available(date).includes(time)}
              onClick={() => show(true)}
            />
          ) : (
            <form action={submit} className="space-y-4">
              <Button
                type="button"
                variant="ghost"
                label={zh ? "修改" : "Edit date & guests"}
                onClick={() => show(false)}
              />
              {[
                "name",
                "email",
                "phone",
                "country",
                "pickup",
                "dropoff",
                "requests",
              ].map((name, j) => {
                const label = (
                  zh
                    ? [
                        "姓名",
                        "邮箱",
                        "电话 / WhatsApp（含国际区号）",
                        "国家",
                        "曼谷接送地址",
                        "下车地址（如不同）",
                        "特殊要求（选填）",
                      ]
                    : [
                        "Full name",
                        "Email",
                        "Mobile / WhatsApp with country code",
                        "Country",
                        "Bangkok hotel or street address",
                        "Drop-off address if different",
                        "Special requirements (optional)",
                      ]
                )[j];
                const props = {
                  label,
                  htmlName: name,
                  width: "100%" as const,
                  size: "lg" as const,
                  value: fields[name] ?? "",
                  isRequired: j < 5,
                  onChange: (value: string) =>
                    setFields((old) => ({
                      ...old,
                      [name]: value.slice(0, 300),
                    })),
                };
                return name === "requests" ? (
                  <TextArea
                    key={name}
                    {...props}
                    rows={3}
                    htmlMaxLength={300}
                  />
                ) : (
                  <TextInput
                    key={name}
                    {...props}
                    type={j === 1 ? "email" : j === 2 ? "tel" : "text"}
                    placeholder={j === 2 ? "+66812345678" : undefined}
                  />
                );
              })}
              {error && (
                <div role="alert">
                  <Text as="p" display="block" className="text-red-700!">
                    {error}
                  </Text>
                </div>
              )}
              <Button
                type="submit"
                variant="primary"
                isDisabled={busy}
                label={zh ? "提交询问" : "Send enquiry"}
                width="100%"
                size="lg"
              />
            </form>
          )}
        </div>
      </Card>
    </section>
  );
}
