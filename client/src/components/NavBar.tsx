// src/components/NavBar.tsx
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

type NavBarProps = {
  user: any | null;
  role: 'attendee' | 'organizer' | null;
};

export default function NavBar({ user, role }: NavBarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const toggleMenu = () => setIsOpen(!isOpen);
  const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white shadow p-4 flex flex-wrap justify-between items-center">
      <div className="flex items-center justify-between w-full md:w-auto">
        <Link to="/" className="font-bold text-xl">
          🎟 TikitiHub
        </Link>

        <button
          className="md:hidden text-gray-700 focus:outline-none"
          onClick={toggleMenu}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={isOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
            />
          </svg>
        </button>
      </div>

      <div
        className={`${
          isOpen ? 'block' : 'hidden'
        } w-full md:flex md:items-center md:w-auto space-y-2 md:space-y-0 md:space-x-4 mt-2 md:mt-0`}
      >
        {!user && (
          <>
            <Link
              to="/login"
              className={`px-4 py-2 rounded text-white ${
                isActive('/login')
                  ? 'bg-green-700'
                  : 'bg-green-500 hover:bg-green-600'
              }`}
            >
              Login
            </Link>
            <Link
              to="/signup"
              className={`px-4 py-2 rounded border border-green-500 ${
                isActive('/signup')
                  ? 'bg-green-100 text-green-700'
                  : 'text-green-500 hover:bg-green-50'
              }`}
            >
              Sign Up
            </Link>
          </>
        )}

        {user && (
          <div className="relative">
            <button
              onClick={toggleDropdown}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center space-x-2"
            >
              <span>Welcome, {user.email}</span>
              <svg
                className={`w-4 h-4 transform ${dropdownOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow-md z-50">
                {role === 'organizer' && (
                  <>
                    <Link
                      to="/organizer-dashboard"
                      className="block px-4 py-2 hover:bg-green-50"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/create-event"
                      className="block px-4 py-2 hover:bg-green-50"
                    >
                      Create Event
                    </Link>
                  </>
                )}

                {role === 'attendee' && (
                  <Link
                    to="/attendee-dashboard"
                    className="block px-4 py-2 hover:bg-green-50"
                  >
                    My Tickets
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
