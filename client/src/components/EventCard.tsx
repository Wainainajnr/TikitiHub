import { useState } from "react";

type EventCardProps = {
  event: {
    id: string;
    title: string;
    date: string;
    venue: string;
    price: number;
    cover_url?: string | null;
  };
};

export default function EventCard({ event }: EventCardProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/payments/mock", {
        // 👆 replace with your backend server URL & route
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          amount: event.price,
        }),
      });

      const data = await res.json();
      alert(`Payment ${data.status}: ${data.message}`);
    } catch (err) {
      console.error(err);
      alert("Payment failed, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border rounded-lg shadow p-4 flex flex-col">
      {event.cover_url && (
        <img
          src={event.cover_url}
          alt={event.title}
          className="rounded-lg mb-4"
        />
      )}
      <h2 className="text-xl font-bold">{event.title}</h2>
      <p className="text-gray-600">{event.date}</p>
      <p className="text-gray-700">{event.venue}</p>
      <p className="font-semibold">KES {event.price}</p>

      <button
        onClick={handlePayment}
        disabled={loading}
        className="mt-3 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50"
      >
        {loading ? "Processing..." : "Buy Ticket"}
      </button>
    </div>
  );
}
