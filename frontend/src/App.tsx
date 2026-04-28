import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  MapPin, Clock, Ticket, User,
  Trash2, LogOut, ArrowRight,
  Calendar, ChevronDown
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

interface Route {
  id: string; type: string; origin: string; destination: string;
  time: string; total: string; available: string; price: string;
}

interface Booking {
  id: string; username: string; routeId: string; seat: string;
}

function App() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [user, setUser] = useState<{ username: string, isAdmin: boolean } | null>(null);
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [view, setView] = useState<'routes' | 'admin' | 'register'>('routes');

  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [regData, setRegData] = useState({ username: '', email: '', contact: '', nidNo: '', address: '', password: '' });
  const [newRoute, setNewRoute] = useState({ type: 'Bus', origin: '', destination: '', time: '', totalSeats: 50, price: 300 });

  useEffect(() => { fetchRoutes(); }, []);

  const fetchRoutes = async () => {
    try { const res = await axios.get(`${API_BASE}/routes`); setRoutes(res.data); }
    catch (err) { console.error(err); }
  };

  const fetchBookings = async (name: string) => {
    try { const res = await axios.get(`${API_BASE}/bookings/${name}`); setBookings(res.data); }
    catch (err) { console.error(err); }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/login`, loginData);
      setUser(res.data);
      fetchBookings(res.data.username);
      setView('routes');
    } catch (err) { alert("Invalid credentials"); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/register`, regData);
      alert("Registration successful.");
      setView('routes');
    } catch (err: any) { alert(err.response?.data?.detail || "Registration failed"); }
  };

  const handleAddRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/routes`, newRoute);
      alert("Route added.");
      fetchRoutes();
      setNewRoute({ type: 'Bus', origin: '', destination: '', time: '', totalSeats: 50, price: 300 });
      setView('routes');
    } catch (err) { alert("Failed to add route"); }
  };

  const handleBook = async (routeId: string) => {
    if (!user) { alert("Please login first."); return; }
    const route = routes.find(r => r.id === routeId);
    if (!route) return;

    const seat = prompt(`Select seat number (1-${route.total}):`);
    if (!seat) return;
    try {
      await axios.post(`${API_BASE}/book`, { username: user.username, routeId: parseInt(routeId), seat: parseInt(seat) });
      alert("Booking confirmed."); fetchRoutes(); fetchBookings(user.username);
    } catch (err: any) { alert(err.response?.data?.detail || "Booking failed"); }
  };

  const handleCancel = async (bookingId: string) => {
    if (!confirm("Cancel reservation?")) return;
    try {
      await axios.post(`${API_BASE}/cancel/${bookingId}`);
      alert("Reservation cancelled."); fetchRoutes(); fetchBookings(user!.username);
    } catch (err) { alert("Cancellation failed"); }
  };

  const uniqueOrigins = Array.from(new Set(routes.map(r => r.origin)));
  const uniqueDestinations = Array.from(new Set(routes.map(r => r.destination)));

  const filteredRoutes = routes.filter(r => {
    const matchFrom = searchFrom ? r.origin === searchFrom : true;
    const matchTo = searchTo ? r.destination === searchTo : true;
    return matchFrom && matchTo;
  });

  return (
    <div className="min-h-screen w-full bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setView('routes')}>
            <span className="text-lg font-bold tracking-tight">SwiftBook</span>
          </div>

          <div className="flex items-center gap-6">
            {user ? (
              <div className="flex items-center gap-4">
                {user.isAdmin && (
                  <button onClick={() => setView('admin')} className="text-sm font-medium hover:text-foreground text-muted-foreground transition-colors cursor-pointer">
                    Management
                  </button>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{user.username}</span>
                </div>
                <button onClick={() => setUser(null)} className="hover:bg-accent hover:text-accent-foreground h-9 px-3 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer flex items-center justify-center">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <button onClick={() => setView('register')} className="hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer text-muted-foreground">
                  Register
                </button>
                <form onSubmit={handleLogin} className="flex items-center gap-3">
                  <input type="text" placeholder="Username" className="flex h-9 w-32 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={loginData.username} onChange={e => setLoginData({ ...loginData, username: e.target.value })} />
                  <input type="password" placeholder="Password" className="flex h-9 w-32 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} />
                  <button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer">
                    Log In
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 pb-24 pt-32">
        {view === 'routes' && (
          <div className="space-y-12">
            <header className="max-w-3xl">
              <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">
                Clinical precision <br /> in travel planning.
              </h1>
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-2xl">
                <div className="relative w-full sm:w-1/3">
                  <MapPin size={16} className="absolute left-3 top-2.5 text-muted-foreground" />
                  <select
                    className="flex h-9 w-full appearance-none rounded-md border border-input bg-background px-3 py-1 pl-9 pr-8 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
                    value={searchFrom}
                    onChange={e => setSearchFrom(e.target.value)}
                  >
                    <option value="">From</option>
                    {uniqueOrigins.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-3 text-muted-foreground pointer-events-none" />
                </div>

                <div className="relative w-full sm:w-1/3">
                  <MapPin size={16} className="absolute left-3 top-2.5 text-muted-foreground" />
                  <select
                    className="flex h-9 w-full appearance-none rounded-md border border-input bg-background px-3 py-1 pl-9 pr-8 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
                    value={searchTo}
                    onChange={e => setSearchTo(e.target.value)}
                  >
                    <option value="">To</option>
                    {uniqueDestinations.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-3 text-muted-foreground pointer-events-none" />
                </div>

                <div className="relative w-full sm:w-1/3">
                  <Calendar size={16} className="absolute left-3 top-2.5 text-muted-foreground" />
                  <input
                    type="date"
                    className="flex h-9 w-full appearance-none rounded-md border border-input bg-background px-3 py-1 pl-9 pr-3 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer text-muted-foreground"
                    value={searchDate}
                    onChange={e => setSearchDate(e.target.value)}
                  />
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <h2 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
                  Available Routes
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredRoutes.map((r) => (
                    <div key={r.id} className="rounded-lg border border-border bg-background text-foreground flex flex-col justify-between">
                      <div className="p-6 pb-4">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-sm font-medium leading-none text-muted-foreground">{r.type}</span>
                          <span className="text-xs font-mono text-muted-foreground">ID {r.id}</span>
                        </div>
                        <div className="text-lg font-semibold flex items-center gap-2">
                          {r.origin} <ArrowRight size={16} className="text-muted-foreground" /> {r.destination}
                        </div>
                        <div className="text-sm font-medium text-muted-foreground mt-2 flex items-center gap-4">
                          <span className="flex items-center gap-1"><Clock size={14} /> {r.time}</span>
                          <span className="flex items-center gap-1"><User size={14} /> {r.available}/{r.total}</span>
                        </div>
                      </div>
                      <div className="p-6 pt-0 flex items-center justify-between mt-auto">
                        <div className="text-2xl font-bold tracking-tight">${r.price}</div>
                        <button onClick={() => handleBook(r.id)} className="border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer">
                          Book Now
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredRoutes.length === 0 && (
                    <div className="col-span-full rounded-lg border border-border border-dashed p-12 text-center text-muted-foreground">
                      No routes found matching your criteria.
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-1 space-y-6">
                <h2 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
                  Your Itinerary
                </h2>
                {!user ? (
                  <div className="rounded-lg border border-border bg-muted/50 p-6 text-center text-sm font-medium text-muted-foreground">
                    Authentication required to view itinerary.
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="rounded-lg border border-border bg-muted/50 p-6 text-center text-sm font-medium text-muted-foreground">
                    No active reservations.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map(b => {
                      const r = routes.find(rt => rt.id === b.routeId);
                      return (
                        <div key={b.id} className="rounded-lg border border-border bg-background text-foreground p-6">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-sm font-semibold text-foreground">{r?.origin} &rarr; {r?.destination}</span>
                            <button onClick={() => handleCancel(b.id)} className="hover:bg-accent hover:text-accent-foreground h-8 w-8 rounded-md flex items-center justify-center transition-colors cursor-pointer text-muted-foreground">
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground mb-4">
                            <span>ID {b.id} • {r?.type}</span>
                            <span>${r?.price}</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
                            <span className="flex items-center gap-1"><Ticket size={14} /> Seat {b.seat}</span>
                            <span className="flex items-center gap-1"><Clock size={14} /> {r?.time}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'register' && (
          <div className="max-w-md mx-auto py-12">
            <div className="rounded-lg border border-border bg-background text-foreground p-8">
              <h2 className="scroll-m-20 pb-6 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
                Register
              </h2>
              <form onSubmit={handleRegister} className="space-y-4">
                <input required type="text" placeholder="Username" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={regData.username} onChange={e => setRegData({ ...regData, username: e.target.value })} />
                <input required type="email" placeholder="Email" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={regData.email} onChange={e => setRegData({ ...regData, email: e.target.value })} />
                <input required type="text" placeholder="Contact" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={regData.contact} onChange={e => setRegData({ ...regData, contact: e.target.value })} />
                <input required type="text" placeholder="NID Number" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={regData.nidNo} onChange={e => setRegData({ ...regData, nidNo: e.target.value })} />
                <input required type="text" placeholder="Address" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={regData.address} onChange={e => setRegData({ ...regData, address: e.target.value })} />
                <input required type="password" placeholder="Password" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={regData.password} onChange={e => setRegData({ ...regData, password: e.target.value })} />

                <div className="pt-4 space-y-3">
                  <button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer">
                    Create Account
                  </button>
                  <button type="button" onClick={() => setView('routes')} className="w-full border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {view === 'admin' && (
          <div className="max-w-md mx-auto py-12">
            <div className="rounded-lg border border-border bg-background text-foreground p-8">
              <h2 className="scroll-m-20 pb-6 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
                Management
              </h2>
              <form onSubmit={handleAddRoute} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none text-foreground">Transport Type</label>
                  <select className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={newRoute.type} onChange={e => setNewRoute({ ...newRoute, type: e.target.value })}>
                    <option>Bus</option><option>Train</option><option>Airline</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none text-foreground">Origin</label>
                    <input required type="text" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={newRoute.origin} onChange={e => setNewRoute({ ...newRoute, origin: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none text-foreground">Destination</label>
                    <input required type="text" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={newRoute.destination} onChange={e => setNewRoute({ ...newRoute, destination: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none text-foreground">Time</label>
                    <input required type="text" placeholder="HH:MM" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={newRoute.time} onChange={e => setNewRoute({ ...newRoute, time: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none text-foreground">Seats</label>
                    <input required type="number" min="1" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={newRoute.totalSeats} onChange={e => setNewRoute({ ...newRoute, totalSeats: parseInt(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none text-foreground">Price</label>
                    <input required type="number" min="0" step="0.01" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={newRoute.price} onChange={e => setNewRoute({ ...newRoute, price: parseFloat(e.target.value) })} />
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  <button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer">
                    Authorize Route
                  </button>
                  <button type="button" onClick={() => setView('routes')} className="w-full border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer">
                    Back to Dashboard
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <footer className="py-8 border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm font-medium leading-none text-muted-foreground">
            Built for software development 2026.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
