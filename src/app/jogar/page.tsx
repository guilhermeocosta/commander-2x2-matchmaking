import type { Metadata } from "next";

import { SITE_URL } from "@/lib/site";

import { EventCodeForm } from "./event-code-form";

export const metadata: Metadata = {
  title: "Jogar · Commander 2x2",
  description: "Digite o código do evento para entrar.",
};

export default function PlayPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-primary">Jogar Commander 2x2</h1>
      <div className="card w-full bg-base-200">
        <div className="card-body items-center gap-4">
          <p>Digite o código do evento que a organização mostrou.</p>
          <EventCodeForm />
        </div>
      </div>
      <a className="link link-primary text-sm" href={SITE_URL}>
        Voltar para commander2x2.org
      </a>
    </main>
  );
}
