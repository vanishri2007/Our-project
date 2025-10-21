import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function FlightSearch() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [flights, setFlights] = useState([]);
  const navigate = useNavigate();

  const handleSearch = async () => {
    const resp = await fetch(`/api/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
    const data = await resp.json();
    setFlights(data);
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl mb-4">Search Flights</h2>
      <input placeholder="From" value={from} onChange={e=>setFrom(e.target.value)} />
      <input placeholder="To" value={to} onChange={e=>setTo(e.target.value)} />
      <button onClick={handleSearch}>Search</button>

      <div className="mt-4">
        {flights.map(f => (
          <div key={f.id} className="p-3 border my-2">
            <div>{f.airline} — {f.from_city} → {f.to_city}</div>
            <div>{f.depart_time} — ₹{f.price}</div>
            <button onClick={() => {
              // store selected flight for booking (simple approach using localStorage)
              localStorage.setItem('selectedFlight', JSON.stringify(f));
              navigate('/booking');
            }}>Book</button>
          </div>
        ))}
      </div>
    </div>
  );
}
