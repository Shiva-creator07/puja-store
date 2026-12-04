import Link from "next/link";
import { isAdmin } from "@/lib/admin-auth";
import { logoutAction } from "@/app/admin/actions";

// Shown at the top of every page, only to a logged-in admin.
export default async function AdminBar() {
  if (!(await isAdmin())) return null;

  return (
    <div className="bg-stone-900 text-sm text-stone-100">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-6 py-2">
        <span className="font-semibold text-amber-300">Admin</span>
        <Link href="/admin" className="hover:underline">
          Dashboard
        </Link>
        <Link href="/admin/orders" className="hover:underline">
          Orders
        </Link>
        <Link href="/admin/products" className="hover:underline">
          Products
        </Link>
        <Link href="/admin/categories" className="hover:underline">
          Categories
        </Link>
        <form action={logoutAction} className="ml-auto">
          <button type="submit" className="text-red-300 hover:underline">
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}