import Link from "next/link";
import { isAdmin } from "@/lib/admin-auth";
import { logoutAction } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/products/new", label: "Add a product" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/categories/new", label: "Add a category" },
];

// Shown at the top of every page, only to a logged-in admin.
export default async function AdminBar() {
  if (!(await isAdmin())) return null;

  return (
    <div className="bg-stone-900 text-sm text-stone-100">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-6 py-2">
        <span className="font-semibold text-amber-300">Admin</span>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="hover:underline">
            {l.label}
          </Link>
        ))}
        <form action={logoutAction} className="ml-auto">
          <button type="submit" className="text-red-300 hover:underline">
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}