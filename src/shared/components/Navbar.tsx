import Link from "next/link";
import { ShoppingCart } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-gray-900 transition-colors hover:text-indigo-600"
        >
          BuyMyShow
        </Link>

        <button
          type="button"
          aria-label="Carrinho de compras"
          className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <ShoppingCart className="h-6 w-6" />
        </button>
      </nav>
    </header>
  );
}
