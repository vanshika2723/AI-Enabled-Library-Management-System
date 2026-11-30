
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BookOpen,
  BrainCircuit,
  CalendarCheck,
  Library,
  ArrowRight,
  Menu,
  X,
  Sparkles,
  BookMarked,
  GraduationCap,
  ShieldCheck,
  Users,
  ChevronRight,
  BookCopy,
  Globe,
  CheckCircle2,
  ArrowUpRight,
  SlidersHorizontal,
  Layers,
  TrendingUp,
  Heart,
  Bookmark,
  Lightbulb,
  RefreshCw,
} from "lucide-react";

import api from "../utils/api";

const FALLBACK_COVER =
  "https://placehold.co/400x560/f3efff/7655c9?text=SmartLib+AI";

const FAVORITES_KEY = "smartlib_home_favorites";

function Home() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("All");
  const [sort, setSort] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // FETCH PUBLIC BOOK COLLECTION
  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api("/books?page=1&limit=100");

      const bookList =
        response?.books ||
        response?.data?.books ||
        [];

      setBooks(Array.isArray(bookList) ? bookList : []);
    } catch (err) {
      setError(err.message || "Unable to load books. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // SAVE FAVORITES
  useEffect(() => {
    try {
      localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(favorites)
      );
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  // MODAL KEYBOARD SUPPORT
  useEffect(() => {
    if (!selectedBook) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedBook(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedBook]);

  // CATEGORIES
  const categories = useMemo(() => {
    const uniqueCategories = books
      .map((book) => book.category)
      .filter(Boolean);

    return ["All", ...new Set(uniqueCategories)];
  }, [books]);

  // STATISTICS
  const availableBooks = books.filter(
    (book) => Number(book.availableCopies) > 0
  ).length;

  const totalCopies = books.reduce(
    (sum, book) => sum + (Number(book.totalCopies) || 0),
    0
  );

  // FILTER AND SORT
  const filteredBooks = useMemo(() => {
    let result = books.filter((book) => {
      const term = search.trim().toLowerCase();

      const title = String(book.title || "").toLowerCase();
      const author = String(book.author || "").toLowerCase();
      const bookCategory = String(book.category || "").toLowerCase();
      const isbn = String(book.isbn || "").toLowerCase();

      const matchesSearch =
        !term ||
        title.includes(term) ||
        author.includes(term) ||
        bookCategory.includes(term) ||
        isbn.includes(term);

      const matchesCategory =
        category === "All" || book.category === category;

      const copies = Number(book.availableCopies) || 0;

      const matchesAvailability =
        availability === "All" ||
        (availability === "Available" && copies > 0) ||
        (availability === "Unavailable" && copies <= 0);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesAvailability
      );
    });

    result = [...result];

    if (sort === "az") {
      result.sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    } else if (sort === "za") {
      result.sort((a, b) =>
        String(b.title || "").localeCompare(String(a.title || ""))
      );
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
    }

    return result;
  }, [books, search, category, availability, sort]);

  // FEATURED BOOKS
  const featuredBooks = useMemo(
    () =>
      books
        .filter((book) => Number(book.availableCopies) > 0)
        .slice(0, 4),
    [books]
  );

  // NAVIGATION
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    setMobileMenu(false);
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setAvailability("All");
    setSort("latest");
  };

  // FAVORITES
  const toggleFavorite = (id) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Not specified";
    }

    return parsed.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
  };

  // REUSABLE BOOK IMAGE
  const BookImage = ({ book, className = "" }) => (
    <img
      src={book?.coverImage || FALLBACK_COVER}
      alt={`${book?.title || "Book"} cover`}
      loading="lazy"
      onError={(event) => {
        if (event.currentTarget.src !== FALLBACK_COVER) {
          event.currentTarget.src = FALLBACK_COVER;
        }
      }}
      className={className}
    />
  );

  // FEATURES
  const features = [
    {
      icon: BrainCircuit,
      title: "AI Smart Assistant",
      text: "Discover books and get intelligent recommendations.",
    },
    {
      icon: CalendarCheck,
      title: "Book Reservations",
      text: "Reserve books and manage your requests easily.",
    },
    {
      icon: BookMarked,
      title: "Borrow Management",
      text: "Track borrowed books, returns and due dates.",
    },
    {
      icon: ShieldCheck,
      title: "Secure Access",
      text: "Dedicated access for students and administrators.",
    },
    {
      icon: Search,
      title: "Smart Search",
      text: "Find books using titles, authors and categories.",
    },
    {
      icon: TrendingUp,
      title: "Reading Insights",
      text: "Track library activity and your reading journey.",
    },
    {
      icon: Bookmark,
      title: "Book Discovery",
      text: "Save and explore books that interest you.",
    },
    {
      icon: Lightbulb,
      title: "Personalized Ideas",
      text: "Explore new topics with intelligent assistance.",
    },
  ];

  const steps = [
    {
      icon: Users,
      number: "01",
      title: "Create Account",
      text: "Join the SmartLib community.",
    },
    {
      icon: Search,
      number: "02",
      title: "Explore Books",
      text: "Find books that interest you.",
    },
    {
      icon: CalendarCheck,
      number: "03",
      title: "Reserve a Book",
      text: "Submit a reservation request.",
    },
    {
      icon: GraduationCap,
      number: "04",
      title: "Learn & Grow",
      text: "Enjoy your learning journey.",
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-[#faf9ff] font-sans text-slate-800">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-purple-100 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1350px] items-center justify-between px-5 py-3 lg:px-8">

          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md shadow-purple-200">
              <Library size={22} />
            </div>

            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900">
                SmartLib <span className="text-purple-600">AI</span>
              </h1>
              <p className="text-[9px] font-bold uppercase tracking-[2px] text-slate-400">
                Intelligent Library
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            {[
              ["Home", "home"],
              ["Explore Books", "explore"],
              ["Features", "features"],
              ["How It Works", "about"],
            ].map(([name, id]) => (
              <button
                key={id}
                onClick={() => scrollToSection(id)}
                className="text-[13px] font-semibold text-slate-600 transition hover:text-purple-600"
              >
                {name}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl border border-purple-200 px-6 py-3 text-sm font-bold text-purple-700 transition hover:bg-purple-50"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-xl bg-purple-600 px-7 py-3 text-sm font-bold text-white shadow-md shadow-purple-200 transition hover:bg-purple-700"
            >
              Get Started
              <ArrowRight className="ml-2 inline" size={16} />
            </Link>
          </div>

          <button
            onClick={() => setMobileMenu((previous) => !previous)}
            className="rounded-lg bg-purple-50 p-2.5 text-purple-700 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t border-purple-100 bg-white px-5 py-5 md:hidden">
            <div className="flex flex-col gap-4">
              {[
                ["Home", "home"],
                ["Explore Books", "explore"],
                ["Features", "features"],
                ["How It Works", "about"],
              ].map(([name, id]) => (
                <button
                  key={id}
                  onClick={() => scrollToSection(id)}
                  className="text-left text-sm font-semibold text-slate-700"
                >
                  {name}
                </button>
              ))}

              <Link
                to="/login"
                onClick={() => setMobileMenu(false)}
                className="rounded-lg border border-purple-200 py-3 text-center text-sm font-bold text-purple-700"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() => setMobileMenu(false)}
                className="rounded-lg bg-purple-600 py-3 text-center text-sm font-bold text-white"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section
        id="home"
        className="relative scroll-mt-20 overflow-hidden bg-gradient-to-br from-[#f5f0ff] via-white to-[#eee7ff]"
      >
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-purple-300/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-[1350px] items-center gap-10 px-5 py-14 sm:py-16 lg:grid-cols-2 lg:px-10 lg:py-20">

          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-4 py-2 text-[10px] font-extrabold tracking-wider text-purple-700 shadow-sm">
              <Sparkles size={14} />
              THE FUTURE OF SMART LIBRARIES
            </div>

            <h1 className="max-w-xl text-4xl font-black leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-[58px]">
              Discover.
              <span className="block bg-gradient-to-r from-purple-600 to-violet-500 bg-clip-text text-transparent">
                Learn.
              </span>
              <span className="block">Grow with AI.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-500 sm:text-base">
              Explore amazing books, discover new ideas and experience
              the power of an intelligent digital library.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => scrollToSection("explore")}
                className="rounded-xl bg-purple-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-1 hover:bg-purple-700"
              >
                Explore Library
                <ArrowRight className="ml-2 inline" size={16} />
              </button>

              <Link
                to="/register"
                className="rounded-xl border border-purple-200 bg-white px-6 py-3.5 text-sm font-bold text-purple-700 transition hover:border-purple-400 hover:bg-purple-50"
              >
                Join SmartLib
              </Link>
            </div>

            <div className="mt-9 grid max-w-md grid-cols-3 gap-3 border-t border-purple-100 pt-6">
              <div>
                <h3 className="text-2xl font-black text-slate-900">
                  {loading ? "..." : books.length}
                </h3>
                <p className="mt-1 text-xs text-slate-500">Book Titles</p>
              </div>

              <div>
                <h3 className="text-2xl font-black text-purple-600">
                  {loading ? "..." : availableBooks}
                </h3>
                <p className="mt-1 text-xs text-slate-500">Available</p>
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900">24/7</h3>
                <p className="mt-1 text-xs text-slate-500">Online Access</p>
              </div>
            </div>
          </div>

          {/* HERO BOOK CARD */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 rounded-3xl bg-purple-200/50 blur-2xl" />

            <div className="relative rounded-3xl border border-purple-100 bg-white p-5 shadow-xl shadow-purple-100 sm:p-6">

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-purple-600">
                    Your Next Chapter
                  </p>
                  <h3 className="mt-1.5 text-xl font-black text-slate-900">
                    Start Exploring
                  </h3>
                </div>

                <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
                  <BrainCircuit size={23} />
                </div>
              </div>

              {featuredBooks.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {featuredBooks.map((book) => (
                    <button
                      key={book._id}
                      onClick={() => setSelectedBook(book)}
                      className="group rounded-xl bg-[#f8f5ff] p-2.5 text-left transition hover:-translate-y-1 hover:shadow-lg"
                    >
                      <BookImage
                        book={book}
                        className="h-32 w-full rounded-lg object-cover sm:h-36"
                      />

                      <h4 className="mt-2.5 truncate text-xs font-bold text-slate-800">
                        {book.title}
                      </h4>

                      <p className="mt-1 truncate text-[11px] text-slate-500">
                        {book.author}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex h-52 flex-col items-center justify-center rounded-xl bg-purple-50">
                  <BookOpen size={36} className="text-purple-400" />
                  <p className="mt-3 text-sm font-bold">Welcome to SmartLib</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Books will appear here.
                  </p>
                </div>
              )}

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-gradient-to-r from-purple-600 to-violet-500 p-3.5 text-white">
                <Sparkles size={22} />
                <div>
                  <p className="text-sm font-bold">
                    AI Smart Recommendations
                  </p>
                  <p className="mt-1 text-[11px] text-purple-100">
                    Discover books for your interests.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK STATS */}
      <section className="relative z-10 mx-auto -mt-5 max-w-[1350px] px-5 lg:px-10">
        <div className="grid gap-3 rounded-2xl border border-purple-100 bg-white p-5 shadow-lg shadow-purple-100/50 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BookOpen,
              title: "Digital Collection",
              value: `${books.length} Titles`,
              color: "bg-purple-100 text-purple-700",
            },
            {
              icon: CheckCircle2,
              title: "Available Books",
              value: `${availableBooks} Titles`,
              color: "bg-emerald-100 text-emerald-700",
            },
            {
              icon: Layers,
              title: "Categories",
              value: `${Math.max(categories.length - 1, 0)} Categories`,
              color: "bg-violet-100 text-violet-700",
            },
            {
              icon: BookCopy,
              title: "Total Copies",
              value: `${totalCopies} Copies`,
              color: "bg-amber-100 text-amber-700",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-xl p-2"
              >
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-800">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {loading ? "Loading..." : item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* EXPLORE BOOKS */}
      <section id="explore" className="scroll-mt-20 bg-white py-16">
        <div className="mx-auto max-w-[1350px] px-5 lg:px-10">

          <div className="mx-auto max-w-xl text-center">
            <span className="text-[10px] font-extrabold uppercase tracking-[2px] text-purple-600">
              Explore The Collection
            </span>

            <h2 className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
              Find Your Next Favourite Book
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              Discover books, explore categories and find your perfect read.
            </p>
          </div>

          {/* SEARCH */}
          <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-xl border border-purple-100 bg-[#faf9ff] p-2 shadow-md sm:flex-row">
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search size={20} className="shrink-0 text-purple-600" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    scrollToSection("book-results");
                  }
                }}
                placeholder="Search books, authors, ISBN..."
                aria-label="Search books"
                className="w-full bg-transparent py-3 text-sm outline-none"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-xs font-bold text-purple-600"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              onClick={() => scrollToSection("book-results")}
              className="rounded-lg bg-purple-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-purple-700"
            >
              Search Books
            </button>
          </div>

          {/* CATEGORY FILTERS */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === item
                    ? "bg-purple-600 text-white shadow-md shadow-purple-200"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-purple-300 hover:text-purple-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* FILTER PANEL */}
          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-purple-100 bg-[#faf9ff] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <SlidersHorizontal size={17} className="text-purple-600" />
              Refine Collection
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={availability}
                onChange={(event) => setAvailability(event.target.value)}
                aria-label="Filter by availability"
                className="rounded-lg border border-purple-100 bg-white px-3 py-2.5 text-xs font-semibold outline-none focus:border-purple-400"
              >
                <option value="All">All Availability</option>
                <option value="Available">Available Books</option>
                <option value="Unavailable">Unavailable Books</option>
              </select>

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort books"
                className="rounded-lg border border-purple-100 bg-white px-3 py-2.5 text-xs font-semibold outline-none focus:border-purple-400"
              >
                <option value="latest">Recently Added</option>
                <option value="az">Title: A to Z</option>
                <option value="za">Title: Z to A</option>
              </select>

              <button
                onClick={resetFilters}
                className="rounded-lg border border-purple-200 px-4 py-2.5 text-xs font-bold text-purple-700 hover:bg-purple-50"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* BOOK RESULTS */}
          <div id="book-results" className="mt-11 scroll-mt-24">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-purple-600">
                  Our Collection
                </p>

                <h3 className="mt-2 text-2xl font-black text-slate-900">
                  {search ? "Search Results" : "Explore All Books"}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {filteredBooks.length} books found
                </p>
              </div>

              <div className="rounded-lg bg-purple-50 px-3 py-2 text-[11px] font-bold text-purple-700">
                <BookCopy className="mr-1 inline" size={14} />
                Smart Library Collection
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {[1, 2, 3, 4].map((number) => (
                  <div
                    key={number}
                    className="h-72 animate-pulse rounded-xl bg-purple-50"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-100 bg-red-50 p-9 text-center">
                <BookOpen className="mx-auto text-red-400" size={36} />

                <p className="mt-3 text-sm font-bold text-red-600">
                  {error}
                </p>

                <button
                  onClick={fetchBooks}
                  className="mt-4 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-bold text-white"
                >
                  <RefreshCw className="mr-2 inline" size={15} />
                  Try Again
                </button>
              </div>
            ) : filteredBooks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/50 px-5 py-16 text-center">
                <Search className="mx-auto text-purple-400" size={38} />

                <h4 className="mt-4 text-lg font-black text-slate-800">
                  No Books Found
                </h4>

                <p className="mt-2 text-xs text-slate-500">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-4 text-sm font-bold text-purple-600"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {filteredBooks.map((book) => (
                  <article
                    key={book._id}
                    className="group overflow-hidden rounded-xl border border-purple-100 bg-white transition duration-300 hover:-translate-y-1 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-100"
                  >
                    <div className="relative overflow-hidden bg-[#f4efff] p-2.5">
                      <BookImage
                        book={book}
                        className="h-40 w-full rounded-lg object-cover transition duration-500 group-hover:scale-105 sm:h-48"
                      />

                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-extrabold text-purple-700 shadow">
                        {book.category || "General"}
                      </span>

                      <button
                        onClick={() => toggleFavorite(book._id)}
                        aria-label={
                          favorites.includes(book._id)
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                        aria-pressed={favorites.includes(book._id)}
                        className="absolute right-4 top-4 rounded-full bg-white/95 p-2 text-slate-500 shadow hover:text-rose-500"
                      >
                        <Heart
                          size={15}
                          fill={
                            favorites.includes(book._id)
                              ? "currentColor"
                              : "none"
                          }
                          className={
                            favorites.includes(book._id)
                              ? "text-rose-500"
                              : ""
                          }
                        />
                      </button>
                    </div>

                    <div className="p-3">
                      <h4 className="truncate text-sm font-extrabold text-slate-800">
                        {book.title}
                      </h4>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {book.author}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-1 border-t border-slate-100 pt-3">
                        <span
                          className={`text-[10px] font-bold ${
                            Number(book.availableCopies) > 0
                              ? "text-emerald-600"
                              : "text-rose-500"
                          }`}
                        >
                          {Number(book.availableCopies) > 0
                            ? `${book.availableCopies} Available`
                            : "Unavailable"}
                        </span>

                        <button
                          onClick={() => setSelectedBook(book)}
                          className="flex items-center gap-1 text-[10px] font-bold text-purple-600"
                        >
                          Details <ChevronRight size={13} />
                        </button>
                      </div>

                      <button
                        onClick={() => setSelectedBook(book)}
                        className="mt-3 w-full rounded-lg border border-purple-200 py-2 text-[11px] font-bold text-purple-700 transition hover:bg-purple-600 hover:text-white"
                      >
                        View Details
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FEATURED BOOKS */}
      <section className="bg-[#f6f2ff] py-16">
        <div className="mx-auto max-w-[1350px] px-5 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-600">
                Handpicked For You
              </span>

              <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
                Available to Explore
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Discover books currently available in our library.
              </p>
            </div>

            <button
              onClick={() => scrollToSection("explore")}
              className="text-xs font-bold text-purple-700 hover:text-purple-900"
            >
              View All Books
              <ArrowRight className="ml-1 inline" size={15} />
            </button>
          </div>

          {featuredBooks.length > 0 ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredBooks.map((book) => (
                <button
                  key={book._id}
                  onClick={() => setSelectedBook(book)}
                  className="flex items-center gap-3 rounded-xl border border-purple-100 bg-white p-3 text-left transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <BookImage
                    book={book}
                    className="h-20 w-14 rounded-lg object-cover"
                  />

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">
                      {book.title}
                    </p>

                    <p className="mt-1 truncate text-[11px] text-slate-500">
                      {book.author}
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">
                      {book.availableCopies} Available
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-xl bg-white p-7 text-center text-sm text-slate-500">
              No available books to feature right now.
            </p>
          )}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-20 bg-white py-16">
        <div className="mx-auto max-w-[1350px] px-5 lg:px-10">
          <div className="mx-auto max-w-xl text-center">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-600">
              Why SmartLib AI
            </span>

            <h2 className="mt-3 text-3xl font-black text-slate-900">
              More Than Just a Library
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              Everything you need for a smarter learning experience.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-purple-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-purple-100"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700 transition group-hover:bg-purple-600 group-hover:text-white">
                    <Icon size={22} />
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    {feature.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="about" className="scroll-mt-20 bg-[#faf9ff] py-16">
        <div className="mx-auto max-w-[1350px] px-5 lg:px-10">
          <div className="text-center">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-600">
              Simple Process
            </span>

            <h2 className="mt-3 text-3xl font-black text-slate-900">
              Your Learning Journey Starts Here
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="rounded-2xl border border-purple-100 bg-white p-6 text-center transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                    <Icon size={26} />
                  </div>

                  <p className="mt-4 text-[10px] font-black tracking-widest text-purple-600">
                    STEP {step.number}
                  </p>

                  <h3 className="mt-2 text-sm font-black text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {step.text}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/register"
              className="inline-flex items-center rounded-xl bg-purple-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-purple-700"
            >
              Create Your Account
              <ArrowRight className="ml-2" size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-12 lg:px-10">
        <div className="relative mx-auto max-w-[1350px] overflow-hidden rounded-3xl bg-gradient-to-r from-purple-700 to-violet-500 px-6 py-12 text-center text-white shadow-xl shadow-purple-200 sm:px-10">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border-[25px] border-white/10" />

          <div className="relative">
            <Sparkles className="mx-auto" size={30} />

            <h2 className="mt-4 text-2xl font-black sm:text-3xl">
              Ready to Discover Something New?
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-purple-100">
              Join SmartLib AI and make every reading experience count.
              Your next favourite book is waiting for you.
            </p>

            <Link
              to="/register"
              className="mt-6 inline-flex items-center rounded-xl bg-white px-7 py-3 font-bold text-purple-700 shadow-lg transition hover:-translate-y-1"
            >
              Get Started Now
              <ArrowRight className="ml-2" size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#211b2d] px-5 py-12 text-white lg:px-10">
        <div className="mx-auto grid max-w-[1350px] gap-9 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="rounded-xl bg-purple-600 p-2.5">
                <Library size={21} />
              </div>

              <h3 className="text-lg font-black">
                SmartLib <span className="text-purple-300">AI</span>
              </h3>
            </Link>

            <p className="mt-4 max-w-xs text-xs leading-7 text-slate-400">
              An intelligent library experience designed to make learning,
              discovery and reading smarter.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-black">Quick Links</h4>

            <div className="mt-4 flex flex-col gap-3 text-xs text-slate-400">
              <button
                onClick={() => scrollToSection("home")}
                className="text-left hover:text-purple-300"
              >
                Home
              </button>

              <button
                onClick={() => scrollToSection("explore")}
                className="text-left hover:text-purple-300"
              >
                Explore Books
              </button>

              <button
                onClick={() => scrollToSection("features")}
                className="text-left hover:text-purple-300"
              >
                Features
              </button>

              <button
                onClick={() => scrollToSection("about")}
                className="text-left hover:text-purple-300"
              >
                How It Works
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-black">Library Access</h4>

            <div className="mt-4 flex flex-col gap-3 text-xs text-slate-400">
              <Link to="/login" className="hover:text-purple-300">
                Student Login
              </Link>

              <Link to="/login" className="hover:text-purple-300">
                Admin Login
              </Link>

              <Link to="/register" className="hover:text-purple-300">
                Student Registration
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-black">Our Vision</h4>

            <p className="mt-4 text-xs leading-7 text-slate-400">
              Connecting readers with knowledge through technology and
              intelligent library management.
            </p>

            <div className="mt-4 flex items-center gap-2 text-purple-300">
              <Globe size={17} />

              <span className="text-[10px] font-bold tracking-wider">
                SMARTER LEARNING FOR EVERYONE
              </span>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-[1350px] border-t border-white/10 pt-6 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} SmartLib AI. All rights reserved.
          <span className="mx-2">•</span>
          Built for smarter learning.
        </div>
      </footer>

      {/* BOOK DETAILS MODAL */}
      {selectedBook && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBook(null)}
          role="presentation"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-purple-100 bg-white p-5 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-modal-title"
          >
            <button
              onClick={() => setSelectedBook(null)}
              aria-label="Close book details"
              className="absolute right-4 top-4 z-10 rounded-full bg-purple-50 p-2 text-slate-600 hover:bg-purple-100"
            >
              <X size={19} />
            </button>

            <div className="grid gap-6 pt-5 sm:grid-cols-2">
              <div className="flex min-h-64 items-center justify-center rounded-xl bg-purple-50 p-4">
                <BookImage
                  book={selectedBook}
                  className="max-h-72 w-full rounded-lg object-contain"
                />
              </div>

              <div className="flex flex-col justify-center">
                <span className="w-fit rounded-full bg-purple-100 px-3 py-1.5 text-[10px] font-extrabold text-purple-700">
                  {selectedBook.category || "General"}
                </span>

                <h2
                  id="book-modal-title"
                  className="mt-4 text-xl font-black leading-tight text-slate-900 sm:text-2xl"
                >
                  {selectedBook.title}
                </h2>

                <p className="mt-2 text-xs font-medium text-slate-500">
                  By {selectedBook.author}
                </p>

                <div className="mt-5 space-y-2.5 text-xs">
                  {[
                    ["ISBN", selectedBook.isbn],
                    ["Publisher", selectedBook.publisher],
                    ["Published Year", selectedBook.publishedYear],
                    ["Language", selectedBook.language],
                    ["Shelf Location", selectedBook.shelfLocation],
                    ["Total Copies", selectedBook.totalCopies],
                    ["Added", formatDate(selectedBook.createdAt)],
                  ]
                    .filter(
                      ([, value]) =>
                        value !== undefined &&
                        value !== null &&
                        value !== ""
                    )
                    .map(([label, value]) => (
                      <div
                        key={label}
                        className="flex justify-between gap-3 border-b border-slate-100 pb-2"
                      >
                        <span className="text-slate-400">{label}</span>
                        <span className="text-right font-bold text-slate-700">
                          {value}
                        </span>
                      </div>
                    ))}
                </div>

                <p className="mt-4 text-xs leading-6 text-slate-500">
                  {selectedBook.description ||
                    "No description available for this book."}
                </p>

                <div className="mt-4 flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      Number(selectedBook.availableCopies) > 0
                        ? "bg-emerald-500"
                        : "bg-rose-500"
                    }`}
                  />

                  <p
                    className={`text-xs font-bold ${
                      Number(selectedBook.availableCopies) > 0
                        ? "text-emerald-600"
                        : "text-rose-500"
                    }`}
                  >
                    {Number(selectedBook.availableCopies) > 0
                      ? `${selectedBook.availableCopies} copies available`
                      : "Currently unavailable"}
                  </p>
                </div>

                <Link
                  to="/login"
                  onClick={() => setSelectedBook(null)}
                  className="mt-5 flex items-center justify-center rounded-lg bg-purple-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-purple-700"
                >
                  Login to Reserve Book
                  <ArrowUpRight className="ml-2" size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
