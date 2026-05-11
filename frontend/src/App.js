import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import ExpertsPage from './pages/ExpertsPage';
import ExpertDetailPage from './pages/ExpertDetailPage';
import BookingPage from './pages/BookingPage';
import MyBookingsPage from './pages/MyBookingsPage';
import './App.css';

function Navbar() {
  const location = useLocation();
  return (
    <nav className="navbar">
      <div className="container nav-inner">
        <NavLink to="/" className="nav-logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">ExpertConnect</span>
        </NavLink>
        <div className="nav-links">
          <NavLink to="/" className={({isActive}) => `nav-link ${isActive && location.pathname === '/' ? 'active' : ''}`}>
            Experts
          </NavLink>
          <NavLink to="/my-bookings" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
            My Bookings
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<ExpertsPage />} />
          <Route path="/experts/:id" element={<ExpertDetailPage />} />
          <Route path="/book/:id" element={<BookingPage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
