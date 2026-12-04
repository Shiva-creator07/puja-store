import Link from "next/link";
import { isAdmin } from "@/lib/admin-auth";

// An "Edit" shortcut that only a logged-in admin can see.
export default async function AdminEditLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  if (!(await isAdmin())) return null;

  return (
    <Link
      href={href}
      className="mb-6 inline-block rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700"
    >
      ✏️ {label}
    </Link>
  );
}