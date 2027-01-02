import type { Metadata } from "next";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = { title: "Connexion" };

export default function Page() {
  return (
    <div className="flex justify-center px-4 py-12">
      <Suspense fallback={<p className="text-muted">Chargement…</p>}>
        <SignIn />
      </Suspense>
    </div>
  );
}
