"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// The root route redirects to /overview. A server-side redirect() cannot be
// statically exported, so the redirect happens on the client instead; this
// keeps the GitHub Pages static export serving a valid page at "/".
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/overview");
  }, [router]);
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <p>
        Redirecting to the <Link href="/overview">Overview</Link>…
      </p>
    </main>
  );
}
