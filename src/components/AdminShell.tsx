import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/products/new", label: "Add a product" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/categories/new", label: "Add a category" },
];

export default function AdminShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-amber-200 pb-4">
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-stone-700">
          <span className="font-semibold text-orange-700">TPS Admin</span>
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="hover:text-orange-700 hover:underline"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/"
            target="_blank"
            className="hover:text-orange-700 hover:underline"
          >
            View store
          </Link>
        </nav>
        <form action={logoutAction}>
          <button type="submit" className="text-sm text-red-600 hover:underline">
            Log out
          </button>
        </form>
      </div>
      <h1 className="mb-6 text-3xl font-bold text-stone-900">{title}</h1>
      {children}
    </div>
  );
}