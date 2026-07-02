import { useState, useEffect } from "react";
import "./App.css";

const MOVIES = [
  "Avengers Endgame", "Baahubali", "Avatar",
  "RRR", "KGF Chapter 2", "Pushpa",
  "Kalki 2898 AD", "Jawan", "Pathaan", "Leo"
];

const THEATRE_MOVIES = {
  "PVR Cinemas":      MOVIES,
  "INOX":             ["Avengers Endgame", "RRR", "KGF Chapter 2", "Jawan", "Pathaan"],
  "Cinepolis":        ["Baahubali", "Avatar", "Pushpa", "Kalki 2898 AD", "Leo"],
  "Miraj Cinemas":    ["KGF Chapter 2", "RRR", "Pushpa", "Baahubali"],
  "Carnival Cinemas": ["Avengers Endgame", "Avatar", "Jawan", "Leo"],
  "SPI Cinemas":      MOVIES,
  "Sathyam Cinemas":  ["Baahubali", "KGF Chapter 2", "RRR", "Pushpa"]
};

const THEATRES        = Object.keys(THEATRE_MOVIES);
const TIMINGS         = ["10:00 AM", "1:30 PM", "4:00 PM", "7:30 PM", "10:00 PM"];
const ROWS            = 10;
const COLS            = 12;
const RECLINER_ROWS   = [0, 1];
const NORMAL_PRICE    = 300;
const RECLINER_PRICE  = 500;

const MOVIE_RATINGS = {
  "Avengers Endgame": "8.4", "Baahubali": "8.0", "Avatar": "7.9",
  "RRR": "7.8", "KGF Chapter 2": "8.2", "Pushpa": "7.6",
  "Kalki 2898 AD": "7.5", "Jawan": "7.2", "Pathaan": "5.9", "Leo": "7.3"
};

const MOVIE_GENRE = {
  "Avengers Endgame": "Action • Sci-Fi", "Baahubali": "Action • Drama",
  "Avatar": "Sci-Fi • Adventure", "RRR": "Action • Drama",
  "KGF Chapter 2": "Action • Crime", "Pushpa": "Action • Drama",
  "Kalki 2898 AD": "Sci-Fi • Action", "Jawan": "Action • Thriller",
  "Pathaan": "Action • Spy", "Leo": "Action • Thriller"
};

function getDates() {
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d.toLocaleDateString("en-IN", {
      day: "2-digit", month: "short", weekday: "short"
    }));
  }
  return dates;
}

function generateBooked(movie, date, theatre, timing) {
  const seed = `${movie}-${date}-${theatre}-${timing}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000;
  }
  const booked = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if ((hash + r * 13 + c * 7) % 10 < 3) booked.push(`${r}-${c}`);
    }
  }
  return booked;
}

function getAvailableSeats(movie, date, theatre, timing) {
  const booked = generateBooked(movie, date, theatre, timing);
  return ROWS * COLS - booked.length;
}

const DATES = getDates();

// ── SEAT PICKER ──────────────────────────────────────
function SeatPicker({ movie, defaultTheatre, onBook }) {
  const [theatre,  setTheatre]  = useState(defaultTheatre || null);
  const [date,     setDate]     = useState(null);
  const [timing,   setTiming]   = useState(null);
  const [selected, setSelected] = useState([]);
  const [booked,   setBooked]   = useState([]);

  const availableTheatres = THEATRES.filter(t => THEATRE_MOVIES[t].includes(movie));

  useEffect(() => {
    if (movie && date && theatre && timing) {
      setBooked(generateBooked(movie, date, theatre, timing));
      setSelected([]);
    }
  }, [movie, date, theatre, timing]);

  const isBooked   = (r, c) => booked.includes(`${r}-${c}`);
  const isSelected = (r, c) => selected.includes(`${r}-${c}`);
  const isRecliner = (r)    => RECLINER_ROWS.includes(r);

  const getSeatClass = (r, c) => {
    if (isBooked(r, c))   return isRecliner(r) ? "seat recliner-booked" : "seat booked";
    if (isSelected(r, c)) return "seat selected";
    if (isRecliner(r))    return "seat recliner";
    return "seat available";
  };

  const handleSeat = (r, c) => {
    if (!timing || isBooked(r, c)) return;
    const key = `${r}-${c}`;
    setSelected(prev =>
      prev.includes(key) ? prev.filter(s => s !== key) : [...prev, key]
    );
  };

  const getSeatLabel = (key) => {
    const [r, c] = key.split("-").map(Number);
    const rowLabel = isRecliner(r)
      ? `R${r + 1}`
      : String.fromCharCode(65 + r - RECLINER_ROWS.length);
    return `${rowLabel}-${c + 1}`;
  };

  const getPrice = (key) => {
    const r = parseInt(key.split("-")[0]);
    return isRecliner(r) ? RECLINER_PRICE : NORMAL_PRICE;
  };

  const total = selected.reduce((sum, key) => sum + getPrice(key), 0);

  const handleBook = () => {
    if (!selected.length) return;
    const ticket = {
      movie, theatre, date, timing,
      seats: selected.map(getSeatLabel).join(", "),
      total,
      bookingId: `BK${Date.now().toString().slice(-6)}`
    };
    setBooked(prev => [...prev, ...selected]);
    setSelected([]);
    onBook(ticket);
  };

  return (
    <div>
      {!defaultTheatre && (
        <div className="card">
          <h3>Select Theatre</h3>
          <div className="options">
            {availableTheatres.map(t => (
              <button key={t}
                className={`option-btn ${theatre === t ? "active" : ""}`}
                onClick={() => { setTheatre(t); setSelected([]); }}
              >{t}</button>
            ))}
          </div>
        </div>
      )}

      {theatre && (
        <div className="card">
          <h3>Select Date</h3>
          <div className="options">
            {DATES.map(d => (
              <button key={d}
                className={`option-btn ${date === d ? "active" : ""}`}
                onClick={() => { setDate(d); setSelected([]); }}
              >{d}</button>
            ))}
          </div>
        </div>
      )}

      {date && (
        <div className="card">
          <h3>Select Show</h3>
          <div className="options">
            {TIMINGS.map(t => (
              <button key={t}
                className={`option-btn ${timing === t ? "active" : ""}`}
                onClick={() => { setTiming(t); setSelected([]); }}
              >
                {t}
                <span className="seats-left">
                  {getAvailableSeats(movie, date, theatre, t)} left
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {movie && date && theatre && timing && (
        <div className="seat-section">
          <div className="divider-label">⭐ Recliner — ₹{RECLINER_PRICE}</div>
          <div className="seat-grid">
            {RECLINER_ROWS.map(r => (
              <div key={r} className="row">
                <span className="row-label">R{r + 1}</span>
                {Array.from({ length: COLS }, (_, c) => (
                  <div key={c} className={getSeatClass(r, c)}
                    onClick={() => handleSeat(r, c)}
                    title={`R${r + 1}-${c + 1} ₹${RECLINER_PRICE}`}
                  />
                ))}
              </div>
            ))}
          </div>

          <hr className="row-divider" />

          <div className="divider-label">Regular — ₹{NORMAL_PRICE}</div>
          <div className="seat-grid">
            {Array.from({ length: ROWS - RECLINER_ROWS.length }, (_, i) => {
              const r = i + RECLINER_ROWS.length;
              return (
                <div key={r} className="row">
                  <span className="row-label">{String.fromCharCode(65 + i)}</span>
                  {Array.from({ length: COLS }, (_, c) => (
                    <div key={c} className={getSeatClass(r, c)}
                      onClick={() => handleSeat(r, c)}
                      title={`${String.fromCharCode(65 + i)}-${c + 1} ₹${NORMAL_PRICE}`}
                    />
                  ))}
                </div>
              );
            })}
          </div>

          <div className="screen-wrap">
            <div className="screen">SCREEN THIS WAY</div>
          </div>

          <div className="legend">
            <div className="legend-item"><div className="seat available" /> Available ₹{NORMAL_PRICE}</div>
            <div className="legend-item"><div className="seat recliner" /> Recliner ₹{RECLINER_PRICE}</div>
            <div className="legend-item"><div className="seat selected" /> Selected</div>
            <div className="legend-item"><div className="seat booked"   /> Booked</div>
          </div>
        </div>
      )}

      {selected.length > 0 && (
        <div className="booking-bar">
          <div className="booking-info">
            <span className="selected-seats-info">{selected.map(getSeatLabel).join(", ")}</span>
            <span>{selected.length} seat(s)</span>
            <span className="total">₹{total}</span>
          </div>
          <button className="book-btn" onClick={handleBook}>Book Now</button>
        </div>
      )}
    </div>
  );
}

// ── TICKET ───────────────────────────────────────────
function Ticket({ ticket, onCancel }) {
  return (
    <div className="ticket">
      <div className="ticket-header">
        <h2>🎟 {ticket.movie}</h2>
        {onCancel && (
          <button className="cancel-btn" onClick={() => onCancel(ticket.bookingId)}>
            Cancel
          </button>
        )}
      </div>
      <div className="ticket-row"><span className="ticket-label">Booking ID</span><span className="ticket-value">{ticket.bookingId}</span></div>
      <div className="ticket-row"><span className="ticket-label">Theatre</span><span className="ticket-value">{ticket.theatre}</span></div>
      <div className="ticket-row"><span className="ticket-label">Date</span><span className="ticket-value">{ticket.date}</span></div>
      <div className="ticket-row"><span className="ticket-label">Show</span><span className="ticket-value">{ticket.timing}</span></div>
      <div className="ticket-row"><span className="ticket-label">Seats</span><span className="ticket-value">{ticket.seats}</span></div>
      <div className="ticket-row"><span className="ticket-label">Total</span><span className="ticket-value red">₹{ticket.total}</span></div>
    </div>
  );
}

// ── MAIN APP ─────────────────────────────────────────
export default function App() {
  const [page,          setPage]          = useState("movies");
  const [activeMovie,   setActiveMovie]   = useState(null);
  const [activeTheatre, setActiveTheatre] = useState(null);
  const [activeMovieInTheatre, setActiveMovieInTheatre] = useState(null);
  const [search,        setSearch]        = useState("");
  const [bookings,      setBookings]      = useState(() => {
    try {
      const saved = localStorage.getItem("mbs_bookings");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [lastTicket,    setLastTicket]    = useState(null);
  const [toast,         setToast]         = useState(null);

  useEffect(() => {
    localStorage.setItem("mbs_bookings", JSON.stringify(bookings));
  }, [bookings]);

  const handleBook = (ticket) => {
    setBookings(prev => [ticket, ...prev]);
    setLastTicket(ticket);
    setToast("✅ Booking Confirmed!");
    setTimeout(() => setToast(null), 3000);
  };

  const handleCancel = (bookingId) => {
    setBookings(prev => prev.filter(b => b.bookingId !== bookingId));
    setToast("❌ Booking Cancelled");
    setTimeout(() => setToast(null), 3000);
  };

  const searchResults = search.trim().length > 1
    ? {
        movies:   MOVIES.filter(m => m.toLowerCase().includes(search.toLowerCase())),
        theatres: THEATRES.filter(t => t.toLowerCase().includes(search.toLowerCase()))
      }
    : null;

  const navTo = (p) => {
    setPage(p);
    setActiveMovie(null);
    setActiveTheatre(null);
    setActiveMovieInTheatre(null);
    setSearch("");
    setLastTicket(null);
  };

  return (
    <div className="layout">

      {/* SIDEBAR */}
      <div className="sidebar">
        <div className="sidebar-title">🎬 Movie Ticket Booking System</div>

        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search movies or theatres..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${page === "movies" && !search ? "active" : ""}`}
            onClick={() => navTo("movies")}
          >🎥 Movies</button>
          <button
            className={`nav-item ${page === "theatres" && !search ? "active" : ""}`}
            onClick={() => navTo("theatres")}
          >🏛 Theatres</button>
          <button
            className={`nav-item ${page === "bookings" && !search ? "active" : ""}`}
            onClick={() => navTo("bookings")}
          >
            🎟 My Bookings
            {bookings.length > 0 && <span className="badge">{bookings.length}</span>}
          </button>
        </nav>
      </div>

      {/* MAIN CONTENT */}
      <div className="main">

        {/* SEARCH RESULTS */}
        {searchResults && (
          <div>
            {searchResults.movies.length > 0 && (
              <div className="card">
                <h3>Movies</h3>
                <div className="movie-grid">
                  {searchResults.movies.map(m => (
                    <div key={m} className="movie-card"
                      onClick={() => { setSearch(""); setActiveMovie(m); setPage("movies"); }}
                    >
                      <div className="movie-emoji">🎬</div>
                      <div className="movie-title">{m}</div>
                      <div className="movie-meta">{MOVIE_GENRE[m]}</div>
                      <div className="movie-rating">IMDb {MOVIE_RATINGS[m]}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {searchResults.theatres.length > 0 && (
              <div className="card">
                <h3>Theatres</h3>
                <div className="theatre-grid">
                  {searchResults.theatres.map(t => (
                    <div key={t} className="theatre-card"
                      onClick={() => { setSearch(""); setActiveTheatre(t); setPage("theatres"); }}
                    >
                      <div className="theatre-emoji">🏛</div>
                      <div className="theatre-title">{t}</div>
                      <div className="theatre-meta">{THEATRE_MOVIES[t].length} movies</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {searchResults.movies.length === 0 && searchResults.theatres.length === 0 && (
              <div className="empty">No results found for "{search}"</div>
            )}
          </div>
        )}

        {/* MOVIES PAGE */}
        {!searchResults && page === "movies" && (
          <div>
            {!activeMovie ? (
              <div className="card">
                <h3>Now Showing</h3>
                <div className="movie-grid">
                  {MOVIES.map(m => (
                    <div key={m} className="movie-card" onClick={() => setActiveMovie(m)}>
                      <div className="movie-emoji">🎬</div>
                      <div className="movie-title">{m}</div>
                      <div className="movie-meta">{MOVIE_GENRE[m]}</div>
                      <div className="movie-rating">IMDb {MOVIE_RATINGS[m]}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <button className="back-btn" onClick={() => { setActiveMovie(null); setLastTicket(null); }}>
                  ← Back to Movies
                </button>
                <div className="card movie-hero">
                  <div className="movie-hero-emoji">🎬</div>
                  <div>
                    <h2>{activeMovie}</h2>
                    <div className="movie-meta">{MOVIE_GENRE[activeMovie]}</div>
                    <div className="movie-rating">IMDb {MOVIE_RATINGS[activeMovie]}</div>
                  </div>
                </div>
                <SeatPicker movie={activeMovie} onBook={handleBook} />
                {lastTicket && lastTicket.movie === activeMovie && (
                  <Ticket ticket={lastTicket} />
                )}
              </div>
            )}
          </div>
        )}

        {/* THEATRES PAGE */}
        {!searchResults && page === "theatres" && (
          <div>
            {!activeTheatre ? (
              <div className="card">
                <h3>Select Theatre</h3>
                <div className="theatre-grid">
                  {THEATRES.map(t => (
                    <div key={t} className="theatre-card" onClick={() => setActiveTheatre(t)}>
                      <div className="theatre-emoji">🏛</div>
                      <div className="theatre-title">{t}</div>
                      <div className="theatre-meta">{THEATRE_MOVIES[t].length} movies available</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <button className="back-btn" onClick={() => { setActiveTheatre(null); setActiveMovieInTheatre(null); setLastTicket(null); }}>
                  ← Back to Theatres
                </button>
                <div className="card">
                  <h3>🏛 {activeTheatre}</h3>
                  <div className="movie-grid" style={{marginTop: "10px"}}>
                    {THEATRE_MOVIES[activeTheatre].map(m => (
                      <div key={m} className="movie-card"
                        onClick={() => setActiveMovieInTheatre(m)}
                        style={{border: activeMovieInTheatre === m ? "2px solid #dc2626" : ""}}
                      >
                        <div className="movie-emoji">🎬</div>
                        <div className="movie-title">{m}</div>
                        <div className="movie-meta">{MOVIE_GENRE[m]}</div>
                        <div className="movie-rating">IMDb {MOVIE_RATINGS[m]}</div>
                      </div>
                    ))}
                  </div>
                </div>
                {activeMovieInTheatre && (
                  <div>
                    <SeatPicker
                      movie={activeMovieInTheatre}
                      defaultTheatre={activeTheatre}
                      onBook={handleBook}
                    />
                    {lastTicket && lastTicket.movie === activeMovieInTheatre && (
                      <Ticket ticket={lastTicket} />
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* MY BOOKINGS PAGE */}
        {!searchResults && page === "bookings" && (
          <div>
            <div className="page-title">My Bookings</div>
            {bookings.length === 0 ? (
              <div className="empty">No bookings yet. Book a movie first!</div>
            ) : (
              bookings.map(b => (
                <Ticket key={b.bookingId} ticket={b} onCancel={handleCancel} />
              ))
            )}
          </div>
        )}

      </div>

      {toast && <div className="toast">{toast}</div>}

    </div>
  );
}