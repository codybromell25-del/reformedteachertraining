"use client";

import { useEffect, useRef, useState } from "react";
import { PICK_PATHWAY } from "@/components/PathwayCards";
import { CONSENT_TEXT, EMAIL_RE, EXPERIENCE, PATHWAYS } from "@/lib/options";

type Errors = Partial<Record<"name" | "email" | "pathway" | "pathwayNote" | "experience", string>>;
type Done = { first: string; email: string; already: boolean };

const field =
  "h-12 w-full rounded-[3px] border-0 bg-paper px-4 text-[16px] text-ink placeholder:text-mute/70 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach";

export default function WaitlistForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pathway, setPathway] = useState("");
  const [note, setNote] = useState("");
  const [experience, setExperience] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const openedAt = useRef(0);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    openedAt.current = performance.now();
  }, []);

  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  // A pathway card was chosen further up the page: select it here.
  useEffect(() => {
    const onPick = (e: Event) => {
      const v = (e as CustomEvent<string>).detail;
      if (!PATHWAYS.some((p) => p.value === v)) return;
      setPathway(v);
      setErrors((er) => (er.pathway ? { ...er, pathway: undefined } : er));
    };
    window.addEventListener(PICK_PATHWAY, onPick);
    return () => window.removeEventListener(PICK_PATHWAY, onPick);
  }, []);

  const clear = (k: keyof Errors) =>
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  function check(): Errors {
    const e: Errors = {};
    if (!name.trim()) e.name = "Please add your name.";
    if (!EMAIL_RE.test(email.trim())) e.email = "Please check your email address.";
    if (!pathway) e.pathway = "Please choose a pathway.";
    if (!experience) e.experience = "Please choose one.";
    return e;
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setFormError(null);
    const e = check();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.getElementById(`wl-${first}`)?.focus();
      return;
    }
    setSending(true);
    try {
      const website = (ev.currentTarget.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          pathway,
          pathwayNote: pathway === "UNSURE" ? note : "",
          experience,
          website,
          elapsed: Math.round(performance.now() - openedAt.current),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        already?: boolean;
        error?: string;
        fieldErrors?: Errors;
      };
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setFormError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setDone({ first: name.trim().split(/\s+/)[0], email: email.trim(), already: !!data.already });
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="border-t-2 border-paper pt-7 outline-none">
        <p className="font-sans text-[clamp(32px,3.6vw,44px)] leading-[0.95] font-bold tracking-[-0.05em] lowercase">
          {done.already ? "you're already on the list." : "you're on the list."}
        </p>
        <p className="mt-5 max-w-[42ch] font-serif text-[17px] text-paper/85">
          {done.already
            ? `Thanks, ${done.first}. We've updated your details.`
            : `Thanks, ${done.first}. We'll email ${done.email} when dates, pricing and bookings are confirmed.`}
        </p>
      </div>
    );
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <span id={`wl-${k}-err`} className="mt-1.5 block text-[14px] font-semibold text-cream">
        {errors[k]}
      </span>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 border-t-2 border-paper pt-7">
      {/* Hidden from people; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
        <label className="block">
          <span className="mb-2 block text-[15px] text-paper/85">Name</span>
          <input
            id="wl-name"
            className={field}
            value={name}
            onChange={(e) => { setName(e.target.value); clear("name"); }}
            autoComplete="name"
            maxLength={120}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "wl-name-err" : undefined}
          />
        </label>
          {err("name")}
        </div>
        <div>
        <label className="block">
          <span className="mb-2 block text-[15px] text-paper/85">Email</span>
          <input
            id="wl-email"
            className={field}
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); clear("email"); }}
            autoComplete="email"
            maxLength={254}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "wl-email-err" : undefined}
          />
        </label>
          {err("email")}
        </div>
      </div>

      <fieldset aria-describedby={errors.pathway ? "wl-pathway-err" : undefined}>
        <legend className="mb-2 block text-[15px] text-paper/85">Pathway</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {PATHWAYS.map((p, i) => (
            <label
              key={p.value}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[3px] border border-paper/30 px-4 py-3 text-[16px] transition-colors hover:border-paper/70 has-[:checked]:border-paper has-[:checked]:bg-paper has-[:checked]:text-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-peach"
            >
              <input
                id={i === 0 ? "wl-pathway" : undefined}
                type="radio"
                name="pathway"
                value={p.value}
                checked={pathway === p.value}
                onChange={() => { setPathway(p.value); clear("pathway"); }}
                className="sr-only"
              />
              {p.label}
            </label>
          ))}
        </div>
        {err("pathway")}
        {pathway === "UNSURE" && (
          <div className="mt-4">
            <label className="block">
              <span className="mb-2 block text-[15px] text-paper/85">
                Let us know how we can help
              </span>
              <textarea
                id="wl-pathwayNote"
                value={note}
                onChange={(e) => { setNote(e.target.value); clear("pathwayNote"); }}
                maxLength={500}
                rows={3}
                aria-describedby={errors.pathwayNote ? "wl-pathwayNote-err" : undefined}
                className="block min-h-24 w-full resize-y rounded-[3px] border-0 bg-paper px-4 py-3 text-[16px] leading-snug text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach"
              />
            </label>
            {err("pathwayNote")}
          </div>
        )}
      </fieldset>

      <div>
      <label className="block">
        <span className="mb-2 block text-[15px] text-paper/85">Pilates experience</span>
        <span className="relative block">
          <select
            id="wl-experience"
            className={`${field} cursor-pointer appearance-none pr-11 ${experience ? "" : "text-mute"}`}
            value={experience}
            onChange={(e) => { setExperience(e.target.value); clear("experience"); }}
            aria-invalid={!!errors.experience}
            aria-describedby={errors.experience ? "wl-experience-err" : undefined}
          >
            <option value="" disabled>
              Choose one
            </option>
            {EXPERIENCE.map((x) => (
              <option key={x.value} value={x.value} className="text-ink">
                {x.label}
              </option>
            ))}
          </select>
          <svg
            aria-hidden
            viewBox="0 0 12 8"
            className="pointer-events-none absolute top-1/2 right-4 h-2 w-3 -translate-y-1/2 text-ink"
          >
            <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </span>
      </label>
        {err("experience")}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex h-[52px] cursor-pointer items-center rounded-[3px] bg-paper px-8 text-[16px] font-semibold text-ink transition-colors hover:bg-cream disabled:cursor-wait disabled:opacity-70"
        >
          {sending ? "Adding you…" : "Join the waitlist"}
        </button>
        <p className="max-w-[36ch] font-serif text-[13.5px] leading-snug text-paper/70">{CONSENT_TEXT}</p>
      </div>

      {formError && (
        <p role="alert" className="text-[15px] font-semibold text-cream">
          {formError}
        </p>
      )}
    </form>
  );
}
