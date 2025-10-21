import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Booking() {
  const selectedFlight = JSON.parse(localStorage.getItem('selectedFlight') || 'null');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const navigate = useNavigate();

  if (!selectedFlight) return <div>No flight selected. Go to search.</div>;

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) return alert('Please login first');
    const resp = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        user_id: user.id,
        flight_id: selectedFlight.id,
        passenger_name: name,
        passenger_age: Number(age)
      })
    });
    if (!resp.ok) {
      const err = await resp.json();
      return alert(err.error || 'Booking failed');
    }
    const booking = await resp.json();
    localStorage.setItem('lastBooking', JSON.stringify(booking));
    navigate('/ticket');
  };

  return (
    <div className="p-8">
      <h2>Booking for {selectedFlight.airline} {selectedFlight.from_city} → {selectedFlight.to_city}</h2>
      <form onSubmit={handleBook}>
        <input placeholder="Passenger name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Age" value={age} onChange={e=>setAge(e.target.value)} />
        <button type="submit">Proceed to Pay</button>
      </form>
    </div>
  );
}
