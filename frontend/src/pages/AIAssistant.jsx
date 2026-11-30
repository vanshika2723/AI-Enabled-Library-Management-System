
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import api from "../utils/api";

import {
  Sparkles,
  Bot,
  User,
  BookOpen,
  Search,
  Brain,
  RefreshCw,
  Library,
  ArrowUpRight,
  Star,
  ChevronDown,
  LoaderCircle,
  AlertCircle,
  WandSparkles,
  Send,
  RotateCcw,
  GraduationCap,
  MessageCircle,
  BookMarked,
  CheckCircle2,
} from "lucide-react";

const suggestions = [
  {
    icon: Search,
    title: "Find a book",
    description: "Search your library collection",
    prompt: "Find books about programming",
    color: "bg-violet-100 text-violet-700",
  },
  {
    icon: Brain,
    title: "AI recommendations",
    description: "Discover books to learn AI",
    prompt: "Recommend some books for learning AI",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    icon: GraduationCap,
    title: "Learning roadmap",
    description: "Plan your learning journey",
    prompt: "Suggest books to learn web development",
    color: "bg-amber-100 text-amber-700",
  },
  {
    icon: Library,
    title: "Library help",
    description: "Get help with library services",
    prompt: "How does the library system work?",
    color: "bg-emerald-100 text-emerald-700",
  },
];

const initialMessage = {
  role: "assistant",
  content:
    "Hello! I'm SmartLib AI, your intelligent library assistant. I can help you discover books, explore learning resources, get personalized recommendations, and answer library-related questions. What would you like to explore today?",
};

// BOOK CARD
function BookCard({ book }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/60">
      <div className="flex gap-4 p-4">
        <div className="flex h-32 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title || "Book cover"}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <BookOpen size={32} className="text-violet-400" />
          )}
        </div>

        <div className="min-w-0 flex-1 py-1">
          <span className="inline-flex rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-violet-700">
            {book.category || "General"}
          </span>

          <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-5 text-slate-900">
            {book.title}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            By {book.author || "Unknown Author"}
          </p>

          <div className="mt-3 flex items-center gap-1.5">
            {book.availableCopies > 0 ? (
              <>
                <CheckCircle2 size={13} className="text-emerald-600" />
                <span className="text-[11px] font-semibold text-emerald-700">
                  {book.availableCopies} copies available
                </span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span className="text-[11px] font-semibold text-rose-600">
                  Currently unavailable
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 border-t border-slate-100 bg-slate-50/80">
        <div className="border-r border-slate-100 px-4 py-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
            Shelf location
          </p>

          <p className="mt-1 truncate text-xs font-semibold text-slate-700">
            {book.shelfLocation || "Not specified"}
          </p>
        </div>

        <div className="px-4 py-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
            Total copies
          </p>

          <p className="mt-1 text-xs font-semibold text-slate-700">
            {book.totalCopies ?? 0}
          </p>
        </div>
      </div>
    </div>
  );
}

// SECTION HEADING
function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
        <Icon size={20} />
      </div>

      <div>
        <h2 className="text-base font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-0.5 text-xs text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

// MAIN COMPONENT
export default function AIAssistant() {
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const [recommendations, setRecommendations] = useState([]);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationError, setRecommendationError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // FETCH RECOMMENDATIONS
  const fetchRecommendations = useCallback(
    async (category = "All") => {
      setRecommendationLoading(true);
      setRecommendationError("");
      setSelectedCategory(category);

      try {
        const query =
          category !== "All"
            ? `?category=${encodeURIComponent(category)}`
            : "";

        const data = await api(`/ai/recommendations${query}`);

        if (!data.success) {
          throw new Error(
            data.message || "Failed to fetch recommendations"
          );
        }

        setRecommendations(data.recommendations || []);
      } catch (error) {
        console.error("Recommendation API Error:", error);

        setRecommendationError(
          error.message || "Unable to load recommendations."
        );

        setRecommendations([]);
      } finally {
        setRecommendationLoading(false);
      }
    },
    []
  );

  // INITIAL RECOMMENDATIONS
  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  // AUTO SCROLL
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, typing]);

  // SEND AI MESSAGE
  const sendMessage = async (text) => {
    const message = text.trim();

    if (!message || typing) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: message,
      },
    ]);

    setInput("");
    setTyping(true);

    try {
      const data = await api("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({
          message,
        }),
      });

      if (!data.success) {
        throw new Error(data.message || "AI request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
          books: data.books || [],
        },
      ]);
    } catch (error) {
      console.error("AI Assistant API Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm unable to connect to the library server right now. Please check your backend connection and try again.",
          books: [],
        },
      ]);
    } finally {
      setTyping(false);
      inputRef.current?.focus();
    }
  };

  // RESET CHAT
  const resetChat = () => {
    if (typing) return;

    setMessages([initialMessage]);
    setInput("");

    inputRef.current?.focus();
  };

  // FORM SUBMIT
  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  // CATEGORY LIST
  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        recommendations
          .map((book) => book.category)
          .filter(Boolean)
      ),
    ],
    [recommendations]
  );

  const isWelcome = messages.length === 1;

  return (
    <div className="min-h-screen bg-[#f7f6fc] px-3 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADER */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
              <Sparkles size={14} />
              SmartLib Intelligence
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              AI Library Assistant
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Your personal companion for discovering knowledge.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2.5 sm:flex">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                <span className="relative h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>

              <span className="text-xs font-semibold text-slate-600">
                Assistant online
              </span>
            </div>

            <button
              onClick={resetChat}
              disabled={typing}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={15} />
              New chat
            </button>
          </div>
        </div>

        {/* CHAT PANEL */}
        <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_15px_60px_-25px_rgba(91,65,160,0.22)]">

          {/* CHAT TOP BAR */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
                <Bot size={23} />

                <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-emerald-500" />
              </div>

              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  SmartLib AI
                </h2>

                <p className="mt-0.5 text-[11px] text-slate-500">
                  Intelligent Library Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-2 text-[11px] font-bold text-violet-700">
              <Sparkles size={13} />
              AI Powered
            </div>
          </div>

          {/* CHAT BODY */}
          <div className="bg-gradient-to-b from-[#faf9ff] via-white to-white px-4 py-6 sm:px-7 sm:py-8">

            {/* WELCOME VIEW */}
            {isWelcome && (
              <div className="mx-auto max-w-4xl">
                <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#4338ca] px-6 py-10 text-center text-white shadow-xl shadow-violet-200/70 sm:px-12 sm:py-14">
                  <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

                  <div className="absolute -bottom-24 -right-12 h-64 w-64 rounded-full bg-indigo-300/20 blur-3xl" />

                  <div className="absolute right-12 top-10 hidden rotate-12 text-white/10 sm:block">
                    <BookOpen size={90} />
                  </div>

                  <div className="relative">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] border border-white/20 bg-white/15 shadow-inner backdrop-blur">
                      <WandSparkles size={31} />
                    </div>

                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-violet-200 sm:text-xs">
                      Your personal learning companion
                    </p>

                    <h2 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                      Knowledge starts
                      <br />
                      with a question.
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-violet-100">
                      Discover books, explore new subjects and get
                      intelligent learning suggestions with your
                      AI-powered library assistant.
                    </p>

                    <div className="mt-7 flex flex-wrap justify-center gap-2">
                      {[
                        { icon: BookOpen, label: "Book discovery" },
                        { icon: Brain, label: "Smart suggestions" },
                        { icon: GraduationCap, label: "Learning support" },
                      ].map((item) => {
                        const Icon = item.icon;

                        return (
                          <span
                            key={item.label}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[10px] font-semibold text-white/90 backdrop-blur sm:text-xs"
                          >
                            <Icon size={13} />
                            {item.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* SUGGESTION CARDS */}
                <div className="mt-8">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        What can I help you with?
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Choose a suggestion to start exploring
                      </p>
                    </div>

                    <Sparkles size={19} className="text-violet-400" />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {suggestions.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.title}
                          onClick={() => sendMessage(item.prompt)}
                          disabled={typing}
                          className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/70 disabled:opacity-50"
                        >
                          <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.color} transition-transform duration-200 group-hover:scale-110`}
                          >
                            <Icon size={21} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-slate-800">
                              {item.title}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {item.description}
                            </p>
                          </div>

                          <ArrowUpRight
                            size={18}
                            className="shrink-0 text-slate-300 transition group-hover:text-violet-600"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* CHAT MESSAGES */}
            {!isWelcome && (
              <div className="mx-auto max-w-4xl space-y-7 py-3">
                {messages.slice(1).map((message, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 sm:gap-4 ${
                      message.role === "user"
                        ? "flex-row-reverse"
                        : "flex-row"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${
                        message.role === "assistant"
                          ? "bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-100"
                          : "bg-slate-900 text-white"
                      }`}
                    >
                      {message.role === "assistant" ? (
                        <Bot size={19} />
                      ) : (
                        <User size={18} />
                      )}
                    </div>

                    <div
                      className={`min-w-0 max-w-[88%] sm:max-w-[80%] ${
                        message.role === "user" ? "text-right" : ""
                      }`}
                    >
                      <div
                        className={`inline-block rounded-2xl px-4 py-3.5 text-left shadow-sm sm:px-5 ${
                          message.role === "assistant"
                            ? "rounded-tl-sm border border-slate-200 bg-white text-slate-700"
                            : "rounded-tr-sm bg-gradient-to-br from-violet-600 to-indigo-600 text-white"
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm leading-7">
                          {message.content}
                        </p>
                      </div>

                      <p
                        className={`mt-2 text-[10px] font-semibold ${
                          message.role === "assistant"
                            ? "text-violet-500"
                            : "text-slate-400"
                        }`}
                      >
                        {message.role === "assistant"
                          ? "✦ SmartLib AI"
                          : "You"}
                      </p>

                      {message.books?.length > 0 && (
                        <div className="mt-4 grid grid-cols-1 gap-3 text-left lg:grid-cols-2">
                          {message.books.map((book) => (
                            <BookCard
                              key={book._id || book.isbn || book.title}
                              book={book}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* TYPING INDICATOR */}
                {typing && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
                      <Bot size={19} />
                    </div>

                    <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-5 py-4 shadow-sm">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500" />

                        <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500 [animation-delay:150ms]" />

                        <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500 [animation-delay:300ms]" />

                        <span className="ml-2 text-xs font-medium text-slate-400">
                          SmartLib AI is thinking...
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* CHAT INPUT */}
          <div className="border-t border-slate-100 bg-white px-3 py-4 sm:px-7 sm:py-5">
            <form onSubmit={handleSubmit} className="mx-auto max-w-4xl">
              <div className="rounded-2xl border border-slate-200 bg-[#faf9ff] p-2 transition-all focus-within:border-violet-300 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-violet-100/60">
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={resetChat}
                    disabled={typing}
                    title="Start a new conversation"
                    className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-violet-500 transition hover:bg-violet-100 hover:text-violet-700 disabled:opacity-40"
                  >
                    <MessageCircle size={19} />
                  </button>

                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                      }
                    }}
                    placeholder="Ask SmartLib AI anything..."
                    rows={1}
                    className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || typing}
                    className="mb-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                  >
                    {typing ? (
                      <LoaderCircle size={19} className="animate-spin" />
                    ) : (
                      <Send size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[10px] text-slate-400">
                <Sparkles size={11} className="text-violet-400" />
                <span>Powered by SmartLib AI</span>
                <span>·</span>
                <span>
                  Press Enter to send, Shift + Enter for a new line
                </span>
              </div>
            </form>
          </div>
        </div>

        {/* SMART RECOMMENDATIONS */}
        <section className="mt-7 rounded-[26px] border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6 lg:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <SectionHeading
              icon={Star}
              title="Recommended for you"
              description="Explore books available in your library collection"
            />

            <button
              onClick={() => fetchRecommendations(selectedCategory)}
              disabled={recommendationLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={recommendationLoading ? "animate-spin" : ""}
              />
              Refresh books
            </button>
          </div>

          {/* CATEGORY FILTER */}
          <div className="mt-6 flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-slate-700">
                Browse by category
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                Filter recommendations by your interests
              </p>
            </div>

            <div className="relative w-full sm:w-60">
              <select
                value={selectedCategory}
                onChange={(e) => fetchRecommendations(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm font-semibold text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "All"
                      ? "All Categories"
                      : category}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* LOADING */}
          {recommendationLoading && (
            <div className="flex flex-col items-center justify-center py-14">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50">
                <LoaderCircle
                  size={27}
                  className="animate-spin text-violet-600"
                />
              </div>

              <p className="mt-4 text-sm font-bold text-slate-700">
                Finding great books...
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Preparing your recommendations
              </p>
            </div>
          )}

          {/* ERROR */}
          {!recommendationLoading && recommendationError && (
            <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50 p-5">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertCircle size={18} />

                <p className="text-sm font-bold">
                  Unable to load recommendations
                </p>
              </div>

              <p className="mt-2 text-xs leading-5 text-rose-600">
                {recommendationError}
              </p>

              <button
                onClick={() => fetchRecommendations(selectedCategory)}
                className="mt-4 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
              >
                Try again
              </button>
            </div>
          )}

          {/* BOOK GRID */}
          {!recommendationLoading &&
            !recommendationError &&
            recommendations.length > 0 && (
              <>
                <div className="mb-4 mt-5 flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-600">
                    Books you may like
                  </p>

                  <span className="rounded-full bg-violet-100 px-3 py-1.5 text-[11px] font-bold text-violet-700">
                    {recommendations.length} books
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {recommendations.map((book) => (
                    <BookCard
                      key={book._id || book.isbn || book.title}
                      book={book}
                    />
                  ))}
                </div>
              </>
            )}

          {/* EMPTY STATE */}
          {!recommendationLoading &&
            !recommendationError &&
            recommendations.length === 0 && (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-400">
                  <BookMarked size={29} />
                </div>

                <h3 className="mt-4 text-sm font-bold text-slate-800">
                  No recommendations found
                </h3>

                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                  There are no books to show in this category right now.
                  Try another category or check back later.
                </p>
              </div>
            )}
        </section>

        {/* FOOTER */}
        <div className="flex items-center justify-center gap-2 py-6 text-center text-[11px] text-slate-400">
          <Sparkles size={13} className="text-violet-400" />

          <span>
            SmartLib AI — Discover more. Learn more. Grow more.
          </span>
        </div>
      </div>
    </div>
  );
}
