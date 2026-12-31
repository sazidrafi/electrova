"use client";
import { useEffect, useState } from "react";
import { Link, Button, Spinner, Dropdown } from "@heroui/react";
import logo from "../../public/images/Logo.png";
import Image from "next/image";
import { Person, ShoppingCart } from "@gravity-ui/icons";
import dynamic from "next/dynamic";
import CartItems from "./CartItems";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/lib/use-auth";
import { clearAuth, getToken, getUser } from "@/app/lib/auth-storage";
import { Label, SearchField } from "@heroui/react";

const ThemeSwitch = dynamic(
  () => import("./ThemeSwitch").then((mod) => mod.ThemeSwitch),
  { ssr: false },
);

export default function Navbar() {
  const [query, setQuery] = useState("");
  const handleSearch = async (value) => {
    // Runs when the user presses Enter
    const trimmed = value.trim();
    if (!trimmed) return;

    // Redirects to /products?q=your-search-term
    router.push(
      `/products/searchedProduct?value=${encodeURIComponent(trimmed)}`,
    );
  };
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const { user, isPending } = useAuth();
  const userId = user?._id;

  const [isCartOpen, setIsCartOpen] = useState(false);
  const handleCart = () => {
    setIsCartOpen(true);
  };
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const user = getUser();
        if (!user) return;
        const token = getToken();
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/cart`,
          {
            method: "GET",
            headers: {
              Authorization: `${token}`,
            },
          },
        );
        const data = await res.json();
        if (!data.success) {
          throw new Error(data.message || "Failed to fetch cart");
        }
        setCart(data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [isCartOpen]);

  const handleLogOut = () => {
    if (!user) {
      router.push("/signin");
      return;
    }
    clearAuth();
    router.replace("/signin");
  };

  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b border-separator bg-background/70 backdrop-blur-lg">
        <header className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              <span className="sr-only">Menu</span>
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
            <Link href="/">
              <Image
                src={logo}
                alt="Navbar Logo"
                width={150}
                height={80}
                className="h-auto w-38"
              />
            </Link>
          </div>
          <ul className="hidden items-center gap-4 md:flex">
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/products">Products</Link>
            </li>
            <li>
              <ThemeSwitch />
            </li>
          </ul>

          <ul className="items-center gap-4 flex">
            <li>
              {/* <Link href="#">
                <Magnifier />
              </Link> */}

              {/* search field */}
              <SearchField
                aria-label="Search"
                name="search"
                onChange={setQuery}
                onSubmit={handleSearch}
              >
                {/* <Label>Searching</Label> */}
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input
                    className="max-w-70"
                    placeholder="Search..."
                  />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>
            </li>
            <li>
              <Dropdown>
                <Button aria-label="Menu" variant="secondary">
                  {isPending ? (
                    <Spinner size="sm" color="current" />
                  ) : user ? (
                    <p>Hi, {user.name.slice(0, 3)}</p>
                  ) : (
                    <Person />
                  )}
                </Button>

                <Dropdown.Popover>
                  <Dropdown.Menu
                    onAction={(key) => {
                      if (key === "dashboard") {
                        router.push("/dashboard");
                      } else if (key === "myorders") {
                        router.push("/myorders");
                      } else if (key === "logout") {
                        handleLogOut();
                      } else if (key === "signin") {
                        router.push("/signin");
                      }
                    }}
                  >
                    <Dropdown.Item id="dashboard" textValue="Profile">
                      Profile
                    </Dropdown.Item>

                    <Dropdown.Item id="myorders" textValue="My orders">
                      My orders
                    </Dropdown.Item>

                    {user ? (
                      <Dropdown.Item
                        key="logout"
                        id="logout"
                        textValue="Log out"
                        variant="danger"
                      >
                        Log out
                      </Dropdown.Item>
                    ) : (
                      <Dropdown.Item
                        key="signin"
                        id="signin"
                        textValue="Sign In"
                      >
                        Sign In
                      </Dropdown.Item>
                    )}
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
              {/* </Link> */}
            </li>
            <li>
              <button onClick={handleCart} className="cursor-pointer">
                <ShoppingCart />
              </button>
            </li>
          </ul>
        </header>
        {isMenuOpen && (
          <div className="border-t border-separator md:hidden">
            <ul className="flex flex-col gap-2 p-4">
              <li>
                <Link href="#" className="block py-2">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="block py-2">
                  Products
                </Link>
              </li>
            </ul>
          </div>
        )}
        {/* Overlay */}
        {isCartOpen && (
          <div
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/50"
          />
        )}
      </nav>
      {/* Cart Sidebar */}
      <aside
        className={`fixed right-0 top-0 z-50 h-dvh
  w-full sm:w-100 md:w-150
  bg-white dark:bg-gray-900 shadow-xl
  transition-transform duration-300 ease-in-out
  flex flex-col
  ${isCartOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 shrink-0">
          <h2 className="text-xl font-semibold">Your Cart</h2>

          <button
            onClick={() => setIsCartOpen(false)}
            className="text-xl cursor-pointer hover:text-red-500 transition"
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="text-gray-600 dark:text-gray-300">Loading cart...</p>
          ) : cart && isCartOpen ? (
            <CartItems cart={cart} userid={userId} />
          ) : (
            <p className="text-gray-600 dark:text-gray-300">
              Your cart is empty!
            </p>
          )}
        </div>

        {/* Checkout Section */}
        <div className="shrink-0 border-t border-gray-200 dark:border-gray-700 p-5 bg-white dark:bg-gray-900">
          <Link href="/checkout" className="w-full">
            <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white rounded-lg py-6 text-base font-semibold">
              Checkout
            </Button>
          </Link>
        </div>
      </aside>
    </>
  );
}
