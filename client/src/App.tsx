import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { supabase } from "./lib/supabaseClient";

// Pages
import LandingPage from "./pages/Landing";
import LoginPage from "./pages/Login";
import SignupPage from "./pages/SignUp";
import EventsPage from "./pages/Events";
import CheckoutPage from "./pages/Checkout";
import OrganizerDashboard from "./pages/OrganizerDashboard";
import AttendeeDashboard from "./pages/AttendeeDashboard";
import CreateEventPage from "./pages/CreateEvent";

function App() {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchRole(userId: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching role:", error.message);
      setRole(null);
    } else {
      setRole(data?.role ?? null);
    }
  }

  useEffect(() => {
    // Get current session
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u) {
        setUser(u);
        fetchRole(u.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          fetchRole(session.user.id);
        } else {
          setUser(null);
          setRole(null);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* Public Events */}
      <Route path="/events" element={<EventsPage />} />

      {/* Login */}
      <Route
        path="/login"
        element={
          user ? (
            role === "organizer" ? (
              <Navigate to="/organizer-dashboard" replace />
            ) : role === "attendee" ? (
              <Navigate to="/attendee-dashboard" replace />
            ) : (
              <Navigate to="/" replace />
            )
          ) : (
            <LoginPage />
          )
        }
      />

      {/* Signup */}
      <Route
        path="/signup"
        element={
          user ? (
            role === "organizer" ? (
              <Navigate to="/organizer-dashboard" replace />
            ) : role === "attendee" ? (
              <Navigate to="/attendee-dashboard" replace />
            ) : (
              <Navigate to="/" replace />
            )
          ) : (
            <SignupPage />
          )
        }
      />

      {/* Organizer Dashboard */}
      <Route
        path="/organizer-dashboard"
        element={
          <ProtectedRoute user={user} role={role} expectedRole="organizer">
            <OrganizerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Create Event */}
      <Route
        path="/create-event"
        element={
          <ProtectedRoute user={user} role={role} expectedRole="organizer">
            <CreateEventPage />
          </ProtectedRoute>
        }
      />

      {/* Attendee Dashboard */}
      <Route
        path="/attendee-dashboard"
        element={
          <ProtectedRoute user={user} role={role} expectedRole="attendee">
            <AttendeeDashboard />
          </ProtectedRoute>
        }
      />

      {/* Checkout (attendee only) */}
      <Route
        path="/checkout/:eventId"
        element={
          <ProtectedRoute user={user} role={role} expectedRole="attendee">
            <CheckoutPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback: redirect unknown paths */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

// ---------------- Protected Route ----------------
function ProtectedRoute({
  user,
  role,
  expectedRole,
  children,
}: {
  user: any;
  role: string | null;
  expectedRole: string;
  children: JSX.Element;
}) {
  if (!user) return <Navigate to="/login" replace />;
  if (role !== expectedRole) return <Navigate to="/login" replace />;
  return children;
}
