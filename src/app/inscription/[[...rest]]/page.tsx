import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = { title: "Inscription" };

export default function Page() {
  return (
    <div className="flex justify-center px-4 py-12">
      <Suspense fallback={<p className="text-muted">Chargement…</p>}>
        <SignUp />
      </Suspense>
    </div>
  );
}
