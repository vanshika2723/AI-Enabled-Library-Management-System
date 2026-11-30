
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";

import {
  Library,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Sparkles,
  BrainCircuit,
  CheckCircle2,
} from "lucide-react";

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const { name, email, password, confirmPassword } = formData;

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          role: "student",
        }),
      });

      setSuccess(
        response.message || "Registration successful! Please sign in."
      );

      setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: { message: "Account created successfully. Please sign in." },
        });
      }, 1200);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-hidden bg-[#faf9ff] font-sans text-slate-800">

      {/* BACKGROUND */}
      <div className="pointer-events-none fixed -right-40 -top-40 h-96 w-96 rounded-full bg-purple-200/30 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-40 -left-40 h-96 w-96 rounded-full bg-violet-200/30 blur-3xl" />

      {/* NAVBAR */}
      <header className="relative z-10 w-full border-b border-purple-100 bg-white/90 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 py-4 sm:px-7 lg:px-10">

          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-violet-500 text-white shadow-lg shadow-purple-200">
              <Library size={24} />
            </div>

            <div>
              <h1 className="text-xl font-black text-slate-900">
                SmartLib <span className="text-purple-600">AI</span>
              </h1>
              <p className="text-[9px] font-bold uppercase tracking-[2px] text-slate-400">
                Intelligent Library
              </p>
            </div>
          </Link>

          <Link
            to="/login"
            className="rounded-xl border border-purple-200 bg-white px-5 py-2.5 text-sm font-bold text-purple-700 transition hover:bg-purple-50"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* MAIN */}
      <main className="relative z-10 grid min-h-[calc(100vh-77px)] w-full lg:grid-cols-2">

        {/* LEFT BRANDING */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-purple-700 via-purple-600 to-violet-600 px-10 py-14 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">

          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[45px] border-white/10" />
          <div className="absolute -bottom-36 -left-32 h-96 w-96 rounded-full border-[45px] border-white/10" />

          <div className="relative flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur">
              <Library size={29} />
            </div>
            <div>
              <h2 className="text-2xl font-black">SmartLib AI</h2>
              <p className="text-xs text-purple-100">
                Intelligent Library Management
              </p>
            </div>
          </div>

          <div className="relative my-12 max-w-2xl">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-purple-100 backdrop-blur">
              <Sparkles size={15} />
              START YOUR LEARNING JOURNEY
            </div>

            <h2 className="text-5xl font-black leading-tight xl:text-6xl">
              Discover.
              <span className="mt-2 block text-purple-200">
                Learn More.
              </span>
              <span className="block">Grow Smarter.</span>
            </h2>

            <p className="mt-7 max-w-lg text-base leading-8 text-purple-100">
              Create your SmartLib account and explore a world of
              knowledge, intelligent recommendations and books.
            </p>

            <div className="mt-10 space-y-5">
              {[
                {
                  icon: BrainCircuit,
                  title: "AI-Powered Discovery",
                  text: "Discover books that match your interests.",
                },
                {
                  icon: BookOpen,
                  title: "Explore Knowledge",
                  text: "Access your library from one place.",
                },
                {
                  icon: ShieldCheck,
                  title: "Personal Student Account",
                  text: "Manage your books and reservations.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex items-center gap-4">
                    <div className="rounded-xl bg-white/15 p-3">
                      <Icon size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold">{item.title}</h3>
                      <p className="mt-1 text-xs text-purple-200">
                        {item.text}
                      </p>
                    </div>

                    <CheckCircle2 className="ml-auto text-purple-200" size={19} />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/20 pt-6">
            <p className="text-xs text-purple-200">
              © {new Date().getFullYear()} SmartLib AI
            </p>
            <p className="text-xs font-semibold text-purple-200">
              Learn • Discover • Grow
            </p>
          </div>
        </section>

        {/* RIGHT REGISTER PANEL */}
        <section className="flex w-full items-center justify-center px-4 py-10 sm:px-8 lg:px-10 xl:px-16">

          <div className="w-full max-w-xl">

            {/* MOBILE BRANDING */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="rounded-2xl bg-purple-600 p-3 text-white shadow-lg shadow-purple-200">
                <Library size={25} />
              </div>

              <div>
                <h2 className="text-xl font-black text-slate-900">
                  SmartLib <span className="text-purple-600">AI</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Intelligent Library Management
                </p>
              </div>
            </div>

            {/* FORM CARD */}
            <div className="rounded-[30px] border border-purple-100 bg-white p-6 shadow-2xl shadow-purple-100/60 sm:p-10 xl:p-12">

              <div className="mb-8">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
                  <GraduationCap size={30} />
                </div>

                <p className="mb-3 text-xs font-black uppercase tracking-[3px] text-purple-600">
                  Join SmartLib AI
                </p>

                <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                  Create Account
                </h1>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  Create your student account to start exploring your library.
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-5">

                {/* NAME */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400"
                    />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      className="w-full rounded-xl border border-purple-100 bg-[#faf9ff] py-4 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:ring-4 focus:ring-purple-100"
                      required
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400"
                    />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      autoComplete="email"
                      className="w-full rounded-xl border border-purple-100 bg-[#faf9ff] py-4 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:ring-4 focus:ring-purple-100"
                      required
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a password"
                      autoComplete="new-password"
                      minLength={6}
                      className="w-full rounded-xl border border-purple-100 bg-[#faf9ff] py-4 pl-12 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:ring-4 focus:ring-purple-100"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-600"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Confirm Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-purple-100 bg-[#faf9ff] py-4 pl-12 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:bg-white focus:ring-4 focus:ring-purple-100"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-600"
                    >
                      {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {/* ERROR */}
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* SUCCESS */}
                {success && (
                  <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 py-4 font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:from-purple-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Create Student Account
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </form>

              {/* SECURITY */}
              <div className="mt-7 flex items-center justify-center gap-2 border-t border-purple-100 pt-6 text-center">
                <ShieldCheck size={16} className="text-purple-500" />
                <p className="text-xs text-slate-400">
                  Your account details are securely processed.
                </p>
              </div>
            </div>

            <p className="mt-7 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-purple-600 hover:text-purple-800"
              >
                Sign In
              </Link>
            </p>

          </div>
        </section>
      </main>
    </div>
  );
}
