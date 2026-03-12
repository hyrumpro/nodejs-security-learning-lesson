import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Items from './Items';
import ItemDetail from './ItemDetail';
import { DataProvider } from '../state/DataContext';
import './App.css';

function App() {
  return (
    <DataProvider>
      <div className="app">
        <header className="app-header">
          <nav className="app-nav">
            <Link to="/" className="app-logo">
              📦 Product Catalog
            </Link>
          </nav>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Items />} />
            <Route path="/items/:id" element={<ItemDetail />} />
          </Routes>
        </main>
        <footer className="app-footer">
          <p>Take-Home Assessment &copy; 2026</p>
        </footer>
      </div>
    </DataProvider>
  );
}

export default App;
