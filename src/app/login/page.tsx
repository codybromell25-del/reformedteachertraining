import type { Metadata } from "next";
import Wordmark from "@/components/Wordmark";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="px-gutter grid min-h-svh content-center py-16">
      <div className="mx-auto w-full max-w-[380px]">
        <Wordmark sub="admin" />
        <h1 className="mt-12 mb-8 font-sans text-[40px] leading-none font-bold tracking-[-0.05em] lowercase">
          sign in.
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
