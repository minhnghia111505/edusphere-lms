import { redirect } from "next/navigation";

/**
 * Root page — redirect to /dashboard (authenticated users)
 * or /login (unauthenticated handled by middleware).
 */
export default function HomePage() {
  redirect("/dashboard");
}
