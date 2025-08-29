// src/pages/OrganizerDashboard.tsx
import React from "react";

interface Event {
  id: number;
  title: string;
  date: string;
  location: string;
}

const OrganizerDashboard: React.FC = () => {
  // Sample data (later replace with API call)
  const myEvents: Event[] = [
    { id: 1, title: "Music Festival", date: "2025-09-05", location: "Nairobi" },
    { id: 2, title: "Tech Conference", date: "2025-07-20", location: "Mombasa" },
    { id: 3, title: "Art Expo", date: "2025-10-15", location: "Kisumu" },
  ];

  const today = new Date();

  const upcomingEvents = myEvents.filter(
    (event) => new Date(event.date) >= today
  );
  const pastEvents = myEvents.filter(
    (event) => new Date(event.date) < today
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Organizer Dashboard</h1>

      {/* Create Event Button */}
      <div className="mb-6">
        <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg">
          + Create New Event
        </button>
      </div>

      {/* Upcoming Events */}
      <section className="mb-10">
        <h2 className="text-2xl font-semibold mb-4">Upcoming Events</h2>
        {upcomingEvents.length > 0 ? (
          <div className="grid gap-4">
            {upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="border p-4 rounded-lg shadow hover:shadow-md"
              >
                <h3 className="text-xl font-bold">{event.title}</h3>
                <p className="text-gray-600">
                  📅 {event.date} | 📍 {event.location}
                </p>
                <button className="mt-2 text-blue-600 hover:underline">
                  Manage Event
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No upcoming events yet.</p>
        )}
      </section>

      {/* Past Events */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Past Events</h2>
        {pastEvents.length > 0 ? (
          <div className="grid gap-4">
            {pastEvents.map((event) => (
              <div
                key={event.id}
                className="border p-4 rounded-lg shadow hover:shadow-md"
              >
                <h3 className="text-xl font-bold">{event.title}</h3>
                <p className="text-gray-600">
                  📅 {event.date} | 📍 {event.location}
                </p>
                <button className="mt-2 text-blue-600 hover:underline">
                  View Reports
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No past events yet.</p>
        )}
      </section>
    </div>
  );
};

export default OrganizerDashboard;
