import React from 'react';

export default function Ticket() {
  const booking = JSON.parse(localStorage.getItem('lastBooking') || 'null');

  if (!booking) return <div>No booking found</div>;

  const handleDownload = async () => {
    // Fetch ticket details from backend (optional)
    const resp = await fetch(`/api/bookings/${booking.id}/ticket`);
    const ticket = await resp.json();
    // Simple download as JSON file (you can convert to PDF later)
    const blob = new Blob([JSON.stringify(ticket, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticket-${booking.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8">
      <h2>Booking Confirmed</h2>
      <p>Booking ID: {booking.id}</p>
      <p>Passenger: {booking.passenger_name}</p>
      <p>Seat: {booking.seat}</p>
      <button onClick={handleDownload}>Download Ticket (JSON)</button>
    </div>
  );
}
