// src/pages/Landing.tsx
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useNavigate } from "react-router-dom";
import { Ticket, Calendar, Users, Smartphone, CreditCard } from "lucide-react";

export default function Landing() {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"attendee" | "organizer">("attendee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Helper: fetch role and redirect
  const redirectBasedOnRole = async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching role:", error.message);
      return;
    }

    const userRole = data?.role;
    if (userRole === "organizer") navigate("/organizer-dashboard");
    else if (userRole === "attendee") navigate("/attendee-dashboard");
    else navigate("/");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) setError(error.message);
    else if (data?.user) await redirectBasedOnRole(data.user.id);

    setLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpError) throw signUpError;

      if (signUpData?.user) {
        const { error: profileError } = await supabase.from("profiles").insert([
          {
            id: signUpData.user.id,
            full_name: name,
            email,
            phone,
            role,
          },
        ]);
        if (profileError) throw profileError;

        if (role === "organizer") navigate("/organizer-dashboard");
        else navigate("/attendee-dashboard");
      }
    } catch (err: any) {
      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50 to-white text-gray-900">
      {/* Navbar */}
      <nav className="w-full flex justify-between items-center p-6 bg-white shadow">
        <h1 className="text-2xl font-bold text-green-600 flex items-center gap-2">
          <Ticket className="w-8 h-8" /> TikitiHub
        </h1>
        <div className="space-x-4">
          <button
            onClick={() => { setShowLogin(true); setShowSignup(false); }}
            className="px-4 py-2 bg-white border border-green-600 text-green-600 rounded hover:bg-green-50"
          >
            Login
          </button>
          <button
            onClick={() => { setShowSignup(true); setShowLogin(false); }}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Sign Up
          </button>
          <a
            href="#events"
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Explore Events
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-20 px-6 relative">
        <h1 className="text-4xl md:text-6xl font-bold mb-4 text-green-600 flex items-center gap-2">
          <Ticket className="w-10 h-10 text-green-500" />
          TikitiHub
        </h1>
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mb-8">
          Discover, book, and manage events seamlessly — whether you’re an attendee or an organizer.
        </p>

        {/* Embedded Login / Signup Forms */}
        {(showLogin || showSignup) && (
          <div className="absolute top-full mt-6 bg-white p-8 rounded-2xl shadow-md w-full max-w-md z-10">
            <h2 className="text-2xl font-bold mb-4 text-green-600 text-center">
              {showLogin ? "Login" : "Sign Up"}
            </h2>
            <form onSubmit={showLogin ? handleLogin : handleSignup} className="space-y-4">
              {!showLogin && (
                <>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                  />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as "organizer" | "attendee")}
                    className="w-full p-2 border rounded"
                  >
                    <option value="attendee">Attendee</option>
                    <option value="organizer">Organizer</option>
                  </select>
                </>
              )}
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2 border rounded"
                required
              />
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded"
                disabled={loading}
              >
                {loading ? (showLogin ? "Logging in..." : "Signing up...") : showLogin ? "Login" : "Sign Up"}
              </button>
            </form>
            <p className="text-sm text-gray-500 text-center mt-2">
              {showLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                onClick={() => { setShowLogin(!showLogin); setShowSignup(!showSignup); setError(null); }}
                className="text-green-600 font-semibold"
              >
                {showLogin ? "Sign Up" : "Login"}
              </button>
            </p>
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50 px-6" id="events">
        <h2 className="text-3xl font-bold text-center mb-10">Why TikitiHub?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
            <Calendar className="w-10 h-10 text-green-600 mb-4" />
            <h3 className="font-semibold mb-2">Find Events You Love</h3>
            <p className="text-gray-600 text-sm">
              Browse concerts, conferences, workshops, and more near you.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
            <CreditCard className="w-10 h-10 text-green-600 mb-4" />
            <h3 className="font-semibold mb-2">Seamless Ticketing</h3>
            <p className="text-gray-600 text-sm">
              Secure and instant payments with M-Pesa & QR ticketing.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
            <Users className="w-10 h-10 text-green-600 mb-4" />
            <h3 className="font-semibold mb-2">For Organizers</h3>
            <p className="text-gray-600 text-sm">
              Publish, manage, and track your event sales easily.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
            <Smartphone className="w-10 h-10 text-green-600 mb-4" />
            <h3 className="font-semibold mb-2">Stay Connected</h3>
            <p className="text-gray-600 text-sm">
              Real-time updates, mobile tickets, and hassle-free check-ins.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-6">
        <h2 className="text-3xl font-bold text-center mb-10">How It Works</h2>
        <ol className="max-w-3xl mx-auto space-y-6">
          {[
            "Sign up as an attendee or organizer.",
            "Browse or create events that matter to you.",
            "Pay securely with M-Pesa or card.",
            "Get your ticket instantly via QR code or email."
          ].map((step, i) => (
            <li key={i} className="flex gap-4 items-start">
              <span className="bg-green-600 text-white w-8 h-8 flex items-center justify-center rounded-full font-bold">{i + 1}</span>
              <p>{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-green-600 text-white text-center">
        <h2 className="text-3xl font-bold mb-6">
          Join thousands of event lovers and organizers today!
        </h2>
        <div className="flex flex-wrap gap-4 justify-center">
          <button onClick={() => { setShowSignup(true); setShowLogin(false); }} className="bg-white text-green-600 px-6 py-3 rounded-xl shadow hover:bg-gray-100 transition">Get Started</button>
          <button onClick={() => { setShowLogin(true); setShowSignup(false); }} className="bg-green-800 px-6 py-3 rounded-xl shadow hover:bg-green-900 transition">Login</button>
          <a href="#events" className="bg-green-500 text-white px-6 py-3 rounded-xl shadow hover:bg-green-700 transition">Browse Events</a>
        </div>
      </section>
    </div>
  );
}
