
import { useState } from "react";
import api from "../utils/api";

import {
  Brain,
  Sparkles,
  Search,
  BookOpen,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Library,
} from "lucide-react";

export default function PersonalizedRecommendations() {
  const [interests, setInterests] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [aiResponse, setAiResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  // GET PERSONALIZED RECOMMENDATIONS
  const getRecommendations = async (e) => {
    e.preventDefault();

    if (!interests.trim()) {
      setError("Please enter your interests first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSearched(true);
      setRecommendations([]);
      setAiResponse("");

      // Centralized API helper (Render backend)
      const data = await api("/ai/personalized-recommendations", {
        method: "POST",
        body: JSON.stringify({
          interests: interests.trim(),
        }),
      });

      if (!data.success) {
        throw new Error(
          data.message || "Unable to fetch recommendations."
        );
      }

      setRecommendations(data.recommendations || []);
      setAiResponse(data.response || "");
    } catch (err) {
      console.error("PERSONALIZED RECOMMENDATIONS ERROR:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* HEADER */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">
              <Sparkles size={17} />
              SMARTLIB AI
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              AI Recommendations
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Discover books selected according to your interests
              with the help of Gemini AI.
            </p>
          </div>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Brain size={30} />
          </div>
        </div>

        {/* SEARCH SECTION */}
        <div className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-violet-600 to-indigo-700 p-6 text-white sm:p-8">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={20} />

              <span className="text-sm font-semibold">
                Personalized Book Finder
              </span>
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              What would you like to learn?
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100">
              Tell us about your interests, skills or favorite
              subjects. Our AI will find matching books from
              your library.
            </p>
          </div>

          <form
            onSubmit={getRecommendations}
            className="space-y-5 p-5 sm:p-8"
          >
            {/* INTEREST INPUT */}
            <div>
              <label
                htmlFor="interests"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Enter Your Interests
              </label>

              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-4 text-slate-400"
                />

                <textarea
                  id="interests"
                  value={interests}
                  onChange={(e) => {
                    setInterests(e.target.value);
                    setError("");
                  }}
                  placeholder="Example: Python programming, Artificial Intelligence, Web Development..."
                  maxLength={300}
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>Describe your learning interests.</span>

                <span>{interests.length}/300</span>
              </div>
            </div>

            {/* SUGGESTED INTERESTS */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Try these interests
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  "Python Programming",
                  "Artificial Intelligence",
                  "Web Development",
                  "Data Science",
                  "Self Help",
                ].map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => {
                      setInterests(interest);
                      setError("");
                    }}
                    className="rounded-full border border-violet-100 bg-violet-50 px-3 py-2 text-xs font-medium text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
                  >
                    + {interest}
                  </button>
                ))}
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <span>{error}</span>
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading || !interests.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-100 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Finding Your Books...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Get Personalized Recommendations
                </>
              )}
            </button>
          </form>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <LoaderCircle
              size={38}
              className="animate-spin text-violet-600"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              AI is finding your books...
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Searching library records and generating suggestions.
            </p>
          </div>
        )}

        {/* AI RESPONSE */}
        {!loading && aiResponse && (
          <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <Brain size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Gemini AI Insights
                </h3>

                <p className="text-xs text-slate-400">
                  Personalized explanation
                </p>
              </div>
            </div>

            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {aiResponse}
            </p>
          </div>
        )}

        {/* RECOMMENDATION CARDS */}
        {!loading && recommendations.length > 0 && (
          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recommended For You
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Books matched with your interests.
                </p>
              </div>

              <span className="rounded-full bg-violet-100 px-4 py-2 text-xs font-bold text-violet-700">
                {recommendations.length} Books Found
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {recommendations.map((book) => (
                <div
                  key={book._id || book.isbn || book.title}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* BOOK COVER */}
                  <div className="flex h-44 items-center justify-center bg-gradient-to-br from-violet-100 via-indigo-50 to-slate-100">
                    {book.coverImage ? (
                      <img
                        src={book.coverImage}
                        alt={book.title || "Book cover"}
                        className="h-full w-full object-contain p-4"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <BookOpen
                        size={55}
                        className="text-violet-300"
                      />
                    )}
                  </div>

                  {/* BOOK DETAILS */}
                  <div className="space-y-3 p-5">
                    <span className="inline-block rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                      {book.category || "General"}
                    </span>

                    <h3 className="line-clamp-2 text-lg font-bold text-slate-900">
                      {book.title}
                    </h3>

                    <p className="text-sm text-slate-500">
                      By {book.author || "Unknown Author"}
                    </p>

                    <p className="line-clamp-3 text-sm leading-6 text-slate-500">
                      {book.description ||
                        "Explore this book from your library collection."}
                    </p>

                    {/* AVAILABILITY */}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-xs text-slate-400">
                          Available Copies
                        </p>

                        <p
                          className={`mt-1 text-sm font-bold ${
                            book.availableCopies > 0
                              ? "text-emerald-600"
                              : "text-rose-600"
                          }`}
                        >
                          {book.availableCopies ?? 0}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-slate-400">
                          Published
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {book.publishedYear || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* EMPTY RESULTS */}
        {!loading &&
          searched &&
          recommendations.length === 0 &&
          !error && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <Library
                size={45}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                No Matching Books Found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                We couldn't find books matching your interests.
                Try searching for another subject.
              </p>

              <button
                onClick={() => {
                  setInterests("");
                  setSearched(false);
                  setAiResponse("");
                  setRecommendations([]);
                  setError("");
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
              >
                <RefreshCw size={16} />
                Try Another Interest
              </button>
            </div>
          )}

        {/* INITIAL STATE */}
        {!searched && !loading && (
          <div className="rounded-2xl border border-dashed border-violet-200 bg-white p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <BookOpen size={27} />
            </div>

            <h3 className="mt-4 font-bold text-slate-800">
              Your Next Favorite Book Is Waiting
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Enter your interests above to discover books
              from your library.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
