import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";

export function Compte() {
  return (
    <>
      <Show when="signed-out">
        <Link href="/connexion" className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">Connexion</Link>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </>
  );
}
