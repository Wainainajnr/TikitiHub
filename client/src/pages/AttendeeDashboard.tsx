import React, { useEffect, useState } from "react";

interface Event {
  id: number;
  title: string;
  date: string;
  location: string;
}

const AttendeeDashboard: React.FC = () => {
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [pastEvents, setPastEvents] = useState<Event[]>([]);

  useEffect(() => {
    // Mock data for now - replace with API fetch later
    const events: Event[] = [
      { id: 1, title: "Tech Summit 2025", date: "2025-09-15", location: "Nairobi" },
      { id: 2, title: "Music Festival", date: "2025-08-10", location: "Mombasa" },
      { id: 3, title: "Startup Pitch Night", date: "2025-10-01", location: "Kisumu" },
    ];

    const today = new Date();

    const upcoming = events.filter((event) => new Date(event.date) >= today);
    const past = events.filter((event) => new Date(event.date) < today);

    setUpcomingEvents(upcoming);
    setPastEvents(past);
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">🎟 Attendee Dashboard</h1>

      {/* Upcoming Events */}
      <section className="mb-10">
        <h2 className="text-2xl font-semibold mb-4">🚀 Upcoming Events</h2>
        {upcomingEvents.length > 0 ? (
          <ul className="space-y-4">
            {upcomingEvents.map((event) => (
              <li key={event.id} className="p-4 border rounded-lg shadow-md">
                <h3 className="text-xl font-bold">{event.title}</h3>
                <p>{new Date(event.date).toDateString()}</p>
                <p className="text-gray-600">{event.location}</p>
                <button className="mt-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                  Buy Ticket
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>No upcoming events 🎉</p>
        )}
      </section>

      {/* Past Events */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">📅 Past Events</h2>
        {pastEvents.length > 0 ? (
          <ul className="space-y-4">
            {pastEvents.map((event) => (
              <li key={event.id} className="p-4 border rounded-lg shadow-sm bg-gray-100">
                <h3 className="text-xl font-bold">{event.title}</h3>
                <p>{new Date(event.date).toDateString()}</p>
                <p className="text-gray-600">{event.location}</p>
                <span className="text-sm text-red-500 font-medium">Event Ended</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No past events yet 👀</p>
        )}
      </section>
    </div>
  );
};

export default AttendeeDashboard;
