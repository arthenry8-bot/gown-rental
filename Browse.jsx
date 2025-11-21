import React, { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import { Link } from "react-router-dom";

/**
 * Enhanced Browse.jsx
 * - Tailwind classes (assumes Tailwind configured)
 * - Client-side filters, sorting, pagination
 * - Mobile filter drawer
 * - Hover animation
 *
 * Drop into: src/pages/Customer/Browse.jsx
 */

const FALLBACK_IMG = "/mnt/data/c3c5cddd-2774-45f6-877e-36b13264f21e.png";

export default function Browse() {
  // data + loading
  const [gowns, setGowns] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI state
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [color, setColor] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // newest, price_asc, price_desc, popular
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 9;

  // mobile filter drawer
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    fetchGowns();
  }, []);

  async function fetchGowns() {
    try {
      const res = await api.get("/gowns");
      // expecting res.data to be an array of gowns
      setGowns(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error("Failed to fetch gowns", e);
      setGowns([]);
    } finally {
      setLoading(false);
    }
  }

  // derived list applying search + filters
  const filtered = useMemo(() => {
    let items = gowns.slice();

    // live search (name, brand, description)
    const q = query.trim().toLowerCase();
    if (q) {
      items = items.filter((g) => {
        return (
          (g.name || "").toLowerCase().includes(q) ||
          (g.brand || "").toLowerCase().includes(q) ||
          (g.description || "").toLowerCase().includes(q)
        );
      });
    }

    // category filter
    if (category && category !== "All") {
      items = items.filter((g) => (g.category || "") === category);
    }

    // color filter
    if (color) {
      items = items.filter((g) => (g.color || "").toLowerCase().includes(color.toLowerCase()));
    }

    // price filter - consider rental_price first, then price
    if (minPrice !== "" || maxPrice !== "") {
      const min = Number(minPrice || 0);
      const max = maxPrice === "" ? Number.MAX_SAFE_INTEGER : Number(maxPrice);
      items = items.filter((g) => {
        const p = Number(g.rental_price ?? g.price ?? 0);
        return p >= min && p <= max;
      });
    }

    // sorting
    if (sortBy === "price_asc") {
      items.sort((a, b) => (Number(a.rental_price ?? a.price ?? 0) - Number(b.rental_price ?? b.price ?? 0)));
    } else if (sortBy === "price_desc") {
      items.sort((a, b) => (Number(b.rental_price ?? b.price ?? 0) - Number(a.rental_price ?? a.price ?? 0)));
    } else if (sortBy === "popular") {
      // fallback: use views or bookings or default to newest if no metric
      items.sort((a, b) => (Number(b.views ?? b.bookings ?? 0) - Number(a.views ?? a.bookings ?? 0)));
    } else {
      // newest: expects created_at ISO string, otherwise keep order
      items.sort((a, b) => {
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return tb - ta;
      });
    }

    return items;
  }, [gowns, query, category, color, minPrice, maxPrice, sortBy]);

  // pagination
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // clamp page
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [pageCount, page]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-600">
        Loading gowns…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-4">
          <h1 className="text-xl font-bold tracking-tight">Browse Gowns</h1>

          {/* search */}
          <div className="flex-1">
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              type="search"
              placeholder="Search gowns, brand, tag..."
              className="w-full border rounded-lg px-3 py-2 text-sm"
              aria-label="Search gowns"
            />
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border px-3 py-2 rounded-md text-sm"
              aria-label="Sort"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Popular</option>
            </select>
            <button
              onClick={() => setDrawerOpen(true)}
              className="px-3 py-2 border rounded-md text-sm sm:hidden md:inline-block"
            >
              Filters
            </button>
          </div>

          {/* mobile filter toggle */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="sm:hidden px-3 py-2 border rounded-md text-sm"
            aria-label="Open filters"
          >
            Filters
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters column (desktop) */}
        <aside className="hidden lg:block">
          <div className="bg-white p-5 rounded-xl border shadow-sm sticky top-8">
            <h2 className="font-semibold mb-4">Filters</h2>

            <div className="mb-3 text-sm">
              <label className="block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                className="w-full border px-3 py-2 rounded-md text-sm"
              >
                <option>All</option>
                {/* if you have fixed categories you can hardcode; otherwise this is generic */}
                <option>Wedding</option>
                <option>Debut</option>
                <option>Evening</option>
              </select>
            </div>

            <div className="mb-3 text-sm">
              <label className="block mb-1">Color</label>
              <input
                value={color}
                onChange={(e) => { setColor(e.target.value); setPage(1); }}
                className="w-full border px-3 py-2 rounded-md text-sm"
                placeholder="e.g. Ivory"
              />
            </div>

            <div className="mb-3 text-sm">
              <label className="block mb-1">Price range</label>
              <div className="flex gap-2">
                <input
                  value={minPrice}
                  onChange={(e) => { setMinPrice(e.target.value.replace(/[^0-9]/g, "")); setPage(1); }}
                  className="border px-3 py-2 rounded-md w-1/2 text-sm"
                  placeholder="Min"
                />
                <input
                  value={maxPrice}
                  onChange={(e) => { setMaxPrice(e.target.value.replace(/[^0-9]/g, "")); setPage(1); }}
                  className="border px-3 py-2 rounded-md w-1/2 text-sm"
                  placeholder="Max"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                  setColor("");
                  setMinPrice("");
                  setMaxPrice("");
                  setSortBy("newest");
                  setPage(1);
                }}
                className="px-3 py-2 border rounded-md text-sm"
              >
                Reset
              </button>
            </div>
          </div>
        </aside>

        {/* Products */}
        <section className="lg:col-span-3">
          {filtered.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border text-center text-gray-600">
              No gowns found matching your filters.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {pageItems.map((g) => {
                  const price = Number(g.rental_price ?? g.price ?? 0).toFixed(2);
                  const isAvailable = (g.status || "").toLowerCase() === "available";
                  const forRent = g.rental_price !== undefined && g.rental_price !== null;
                  return (
                    <article
                      key={g.id}
                      className="bg-white rounded-xl border overflow-hidden transform transition hover:shadow-xl hover:-translate-y-1"
                    >
                      <div className="relative w-full h-72 bg-gray-100">
                        <img
                          src={g.image_url || FALLBACK_IMG}
                          alt={g.name}
                          className="w-full h-full object-cover"
                        />

                        {/* tags */}
                        <div className="absolute top-3 left-3 flex gap-2">
                          {forRent ? (
                            <span className="text-xs bg-white/90 px-2 py-1 rounded-full font-semibold">For Rent</span>
                          ) : (
                            <span className="text-xs bg-white/90 px-2 py-1 rounded-full font-semibold">For Sale</span>
                          )}

                          {(g.condition || "") && (
                            <span className="text-xs bg-white/90 px-2 py-1 rounded-full">{g.condition}</span>
                          )}
                        </div>

                        {/* status pill */}
                        <div className="absolute top-3 right-3">
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-semibold ${
                              isAvailable ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                            }`}
                          >
                            {g.status || "Unknown"}
                          </span>
                        </div>
                      </div>

                      <div className="p-4">
                        <div className="flex justify-between items-start">
                          <h3 className="text-sm font-semibold">{g.name}</h3>
                          <div className="text-sm font-bold">₱{price}</div>
                        </div>

                        <p className="text-xs text-gray-500 mt-1">
                          {g.category || "—"} • {g.color || "—"} • {g.size || "—"}
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <Link to={`/gown/${g.id}`}>
                            <button className="w-full text-xs border rounded-md px-3 py-2">View</button>
                          </Link>
                          <button
                            disabled={!isAvailable || !forRent}
                            className={`w-full text-xs rounded-md px-3 py-2 ${
                              !isAvailable || !forRent ? "bg-gray-200 text-gray-500" : "bg-blue-600 text-white"
                            }`}
                          >
                            {forRent ? (isAvailable ? "Rent" : "Unavailable") : "Buy"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination controls */}
              <div className="mt-8 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
                </div>

                <div className="inline-flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-2 border rounded-md text-sm disabled:opacity-50"
                  >
                    Previous
                  </button>

                  {/* numeric pages (limit to a reasonable set around the current page) */}
                  <div className="inline-flex items-center gap-1">
                    {Array.from({ length: pageCount }, (_, i) => i + 1)
                      .filter((n) => Math.abs(n - page) <= 2 || n === 1 || n === pageCount)
                      .map((n, idx, arr) => {
                        // add ellipsis where gap > 1
                        const prev = idx > 0 ? arr[idx - 1] : null;
                        // if there's a discontinuity, show ellipsis
                        // We'll render numbers using a local mapping: but because filter created arr that already omitted some, simpler to render all with cond.
                        return (
                          <button
                            key={n}
                            onClick={() => setPage(n)}
                            className={`px-3 py-2 border rounded-md text-sm ${n === page ? "bg-gray-800 text-white" : ""}`}
                          >
                            {n}
                          </button>
                        );
                      })}
                  </div>

                  <button
                    onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                    disabled={page === pageCount}
                    className="px-3 py-2 border rounded-md text-sm disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Mobile filter drawer (simple) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute right-0 top-0 h-full w-80 bg-white p-5 shadow-xl overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Filters</h3>
              <button onClick={() => setDrawerOpen(false)} className="text-sm px-2 py-1">Close</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                  className="w-full border px-3 py-2 rounded-md text-sm"
                >
                  <option>All</option>
                  <option>Wedding</option>
                  <option>Debut</option>
                  <option>Evening</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-1">Color</label>
                <input
                  value={color}
                  onChange={(e) => { setColor(e.target.value); setPage(1); }}
                  className="w-full border px-3 py-2 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm mb-1">Price Range</label>
                <div className="flex gap-2">
                  <input
                    value={minPrice}
                    onChange={(e) => { setMinPrice(e.target.value.replace(/[^0-9]/g, "")); setPage(1); }}
                    className="border px-3 py-2 rounded-md w-1/2 text-sm"
                    placeholder="Min"
                  />
                  <input
                    value={maxPrice}
                    onChange={(e) => { setMaxPrice(e.target.value.replace(/[^0-9]/g, "")); setPage(1); }}
                    className="border px-3 py-2 rounded-md w-1/2 text-sm"
                    placeholder="Max"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setQuery("");
                    setCategory("All");
                    setColor("");
                    setMinPrice("");
                    setMaxPrice("");
                    setSortBy("newest");
                    setPage(1);
                    setDrawerOpen(false);
                  }}
                  className="px-3 py-2 border rounded-md text-sm"
                >
                  Reset
                </button>

                <button
                  onClick={() => setDrawerOpen(false)}
                  className="px-3 py-2 bg-gray-800 text-white rounded-md text-sm"
                >
                  Apply
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
