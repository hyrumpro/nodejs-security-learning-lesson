import React from 'react';
import { FixedSizeGrid as Grid } from 'react-window';
import { Link } from 'react-router-dom';
import './VirtualizedItems.css';

const COLUMN_COUNT = 3;
const ITEM_HEIGHT = 180;
const MIN_COLUMN_WIDTH = 280;

function VirtualizedItemsList({ items, loading }) {
  if (loading && items.length === 0) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <p>No products found</p>
      </div>
    );
  }

  // Calculate responsive column count based on typical card width
  const getColumns = () => {
    if (typeof window === 'undefined') return COLUMN_COUNT;
    const width = window.innerWidth;
    if (width < 640) return 1;
    if (width < 900) return 2;
    return Math.floor(width / MIN_COLUMN_WIDTH);
  };

  const columnCount = getColumns();
  const rowCount = Math.ceil(items.length / columnCount);

  const Cell = ({ columnIndex, rowIndex, style }) => {
    const index = rowIndex * columnCount + columnIndex;
    const item = items[index];

    if (!item) {
      return <div style={style} className="virtualized-cell-empty" />;
    }

    return (
      <div style={style} className="virtualized-cell">
        <Link to={`/items/${item.id}`} className="item-link">
          <div className="item-card">
            <h3 className="item-name">{item.name}</h3>
            <span className="item-category">{item.category}</span>
            <span className="item-price">${item.price.toLocaleString()}</span>
          </div>
        </Link>
      </div>
    );
  };

  return (
    <div className="virtualized-list-container">
      <Grid
        columnCount={columnCount}
        columnWidth={width => {
          const containerWidth = typeof window !== 'undefined' ? window.innerWidth - 32 : 1200;
          const cols = columnCount;
          return Math.floor(containerWidth / cols) - 16;
        }}
        height={Math.min(rowCount * ITEM_HEIGHT, 600)}
        rowCount={rowCount}
        rowHeight={ITEM_HEIGHT}
        width={typeof window !== 'undefined' ? window.innerWidth - 32 : 1200}
      >
        {Cell}
      </Grid>
    </div>
  );
}

export default VirtualizedItemsList;
