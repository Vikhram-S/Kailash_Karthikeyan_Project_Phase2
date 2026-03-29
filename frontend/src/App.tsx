import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import LiveCamera from './components/LiveCamera';
import AdminDashboard from './pages/AdminDashboard';
import Logs from './pages/Logs';
import { Camera, Shield, List } from 'lucide-react';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col items-center w-full bg-slate-50">
        <header className="w-full bg-indigo-600 text-white shadow-md p-4">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <h1 className="text-xl font-bold">AI powered smart door bell system using TinyML</h1>
            <nav className="flex space-x-6">
              <Link to="/" className="flex items-center space-x-2 hover:text-indigo-200 transition">
                <Camera size={20} />
                <span>Live Camera</span>
              </Link>
              <Link to="/admin" className="flex items-center space-x-2 hover:text-indigo-200 transition">
                <Shield size={20} />
                <span>Admin</span>
              </Link>
              <Link to="/logs" className="flex items-center space-x-2 hover:text-indigo-200 transition">
                <List size={20} />
                <span>Logs</span>
              </Link>
            </nav>
          </div>
        </header>
        
        <main className="flex-grow w-full max-w-6xl mx-auto p-4 flex justify-center">
          <Routes>
            <Route path="/" element={<LiveCamera />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/logs" element={<Logs />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
