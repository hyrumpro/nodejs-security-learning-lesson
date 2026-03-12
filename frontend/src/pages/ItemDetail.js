import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../state/DataContext';
import './ItemDetail.css';

function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchItemById, loading, error } = useData();
  const [item, setItem] = useState(null);
  const [fetchError, setFetchError] = useState(null);

  const loadItem = useCallback(async () => {
    setFetchError(null);
    try {
      const data = await fetchItemById(id);
      setItem(data);
    } catch (err) {
      setFetchError(err.message);
      setTimeout(() => navigate('/'), 3000);
    }
  }, [id, fetchItemById, navigate]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  if (loading && !item) {
    return (
      <div className="item-detail-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (fetchError || error) {
    return (
      <div className="item-detail-container">
        <div className="error-state">
          <h2>Product Not Found</h2>
          <p>{fetchError || error}</p>
          <p>Redirecting to products list...</p>
          <Link to="/" className="back-link">Go back now</Link>
        </div>
      </div>
    );
  }

  if (!item) {
    return null;
  }

  return (
    <div className="item-detail-container">
      <div className="item-detail-card">
        <Link to="/" className="back-button">
          ← Back to Products
        </Link>
        
        <div className="item-detail-content">
          <span className="item-detail-category">{item.category}</span>
          <h1 className="item-detail-name">{item.name}</h1>
          <div className="item-detail-price">${item.price.toLocaleString()}</div>
          
          <div className="item-detail-info">
            <div className="info-row">
              <span className="info-label">Product ID:</span>
              <span className="info-value">{item.id}</span>
            </div>
          </div>
          
          <button className="add-to-cart-btn">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default ItemDetail;
