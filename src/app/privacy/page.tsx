import type { Metadata } from "next";
import Link from "next/link";
import Wordmark from "@/components/Wordmark";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <>
      <header className="px-gutter pt-6 pb-5">
        <Wordmark />
      </header>
      <main className="px-gutter pt-10 pb-24">
        <article className="max-w-[62ch] font-serif text-[17px] leading-[1.65] [&_h2]:mt-10 [&_h2]:mb-2 [&_h2]:font-sans [&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:tracking-[-0.03em] [&_p]:mt-3">
          <h1 className="font-sans text-[clamp(40px,6vw,64px)] leading-[0.95] font-bold tracking-[-0.05em] lowercase">
            privacy.
          </h1>
          <p className="mt-6">
            This page covers the waitlist on this website. When you join it, we keep your name,
            email address, the pathway you picked, anything you wrote about it, and your Pilates experience.
          </p>
          <h2>Why we keep it</h2>
          <p>
            To email you about Reformed Teacher Training: course dates, pricing and when bookings
            open. We don&rsquo;t use it for anything else, and we don&rsquo;t sell or share it.
          </p>
          <h2>Who can see it</h2>
          <p>Only the Reformed team, through a password-protected admin page.</p>
          <h2>Leaving the list</h2>
          <p>
            Reply to any email from us and ask to be removed
            {SITE.contactEmail ? (
              <>
                , or write to <a className="underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
              </>
            ) : null}
            . We&rsquo;ll delete your details.
          </p>
          <p className="mt-12">
            <Link href="/" className="font-sans underline underline-offset-4">
              Back to the waitlist
            </Link>
          </p>
        </article>
      </main>
    </>
  );
}
