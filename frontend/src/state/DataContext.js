import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();
const API_BASE = 'http://localhost:3001/api';

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
    hasMore: false
  });
  const [searchQuery, setSearchQuery] = useState('');

  const fetchItems = useCallback(async (page = 1, pageSize = 10, search = '') => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString()
      });
      
      if (search && search.trim()) {
        params.append('q', search.trim());
      }
      
      const res = await fetch(`${API_BASE}/items?${params.toString()}`);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const json = await res.json();
      setItems(json.data || []);
      setPagination(json.pagination || pagination);
      setSearchQuery(search);
    } catch (err) {
      setError(err.message);
      console.error('Fetch items error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchItemById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const res = await fetch(`${API_BASE}/items/${id}`);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      return await res.json();
    } catch (err) {
      setError(err.message);
      console.error('Fetch item error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/stats`);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      return await res.json();
    } catch (err) {
      console.error('Fetch stats error:', err);
      throw err;
    }
  }, []);

  const value = {
    items,
    loading,
    error,
    pagination,
    searchQuery,
    fetchItems,
    fetchItemById,
    fetchStats,
    setItems,
    setPagination
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
