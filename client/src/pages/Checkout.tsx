import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { generateTicketPNGDataUrl } from "../lib/qr";

type Event = {
  id: string;
  title: string;
  date: string;
  venue: string;
  price: number;
};

export default function Checkout() {
  const { eventId } = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<string>("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("events")
        .select("*")
        .eq("id", eventId)
        .single();
      setEvent(data as Event);
    })();
  }, [eventId]);

  const handlePay = async () => {
    if (!event) return;

    setStatus("Processing payment...");

    try {
      // MOCK PAYMENT FLOW
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setStatus("Payment successful! Generating ticket...");

      // Create ticket in Supabase
      const { data: ticket } = await supabase
        .from("tickets")
        .insert({ event_id: event.id, phone })
        .select()
        .single();

      // Generate QR code data URL
      const dataUrl = await generateTicketPNGDataUrl({
        id: ticket.id,
        event: event.title,
        date: event.date,
        phone,
      });

      // Update ticket with QR code
      await supabase
        .from("tickets")
        .update({ qr_data_url: dataUrl })
        .eq("id", ticket.id);

      setQrDataUrl(dataUrl);
      setStatus("Ticket ready! Show QR at entrance.");
    } catch (e: any) {
      console.error(e);
      setStatus("Payment error. Try again.");
    }
  };

  const handleDownloadTicket = () => {
    if (!qrDataUrl || !event) return;

    // Open a styled ticket preview in new tab
    const newTab = window.open();
    if (newTab) {
      newTab.document.write(`
        <html>
        <head>
          <title>Ticket Preview - ${event.title}</title>
          <style>
            body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin:0; background:#f3f3f3; }
            .ticket { background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); text-align: center; width: 320px; }
            .ticket h2 { margin-bottom: 8px; font-size: 20px; color: #111; }
            .ticket p { margin: 4px 0; color: #555; }
            .ticket img { margin-top: 12px; border:1px solid #ddd; border-radius:8px; width: 200px; height:200px; }
          </style>
        </head>
        <body>
          <div class="ticket">
            <h2>${event.title}</h2>
            <p><strong>Date:</strong> ${new Date(event.date).toLocaleString()}</p>
            <p><strong>Venue:</strong> ${event.venue}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <img src="${qrDataUrl}" alt="QR Ticket"/>
          </div>
        </body>
        </html>
      `);
      newTab.document.close();
    }

    // Trigger download
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${event.title}-${phone}.png`;
    link.click();
  };

  if (!event) return <p>Loading...</p>;

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-2xl shadow">
      <h2 className="text-xl font-bold mb-1">{event.title}</h2>
      <p className="text-gray-600 mb-4">
        {new Date(event.date).toLocaleString()} · {event.venue}
      </p>
      <p className="font-semibold mb-4">KES {event.price.toLocaleString()}</p>

      <label className="block text-sm mb-1">
        M-Pesa Phone (format 2547…)
      </label>
      <input
        className="w-full border rounded-lg px-3 py-2 mb-3"
        placeholder="2547XXXXXXXX"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <button
        onClick={handlePay}
        className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded mb-3"
      >
        Pay Now
      </button>

      {status && <p className="text-gray-700 mt-2">{status}</p>}

      {qrDataUrl && (
        <div className="mt-4 text-center">
          <p className="text-green-600 font-semibold mb-2">
            🎟 Your QR Ticket
          </p>
          <img
            src={qrDataUrl}
            alt="QR Ticket"
            className="mx-auto border rounded-lg mb-2"
          />
          <button
            onClick={handleDownloadTicket}
            className="mt-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Preview & Download Ticket
          </button>
        </div>
      )}
    </div>
  );
}
