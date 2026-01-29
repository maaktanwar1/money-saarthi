/**
 * Virtual List Component
 * Renders only visible items for performance with large lists
 * 
 * Uses CSS transforms for smooth scrolling
 */

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';

/**
 * VirtualList - Renders large lists efficiently
 */
export const VirtualList = ({
  items,
  itemHeight = 60,
  containerHeight = 500,
  renderItem,
  overscan = 5,
  className = '',
  emptyMessage = 'No items to display',
}) => {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);

  // Calculate visible range
  const { startIndex, endIndex, visibleItems, totalHeight } = useMemo(() => {
    const totalHeight = items.length * itemHeight;
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const visibleCount = Math.ceil(containerHeight / itemHeight) + overscan * 2;
    const endIndex = Math.min(items.length, startIndex + visibleCount);
    
    const visibleItems = items.slice(startIndex, endIndex).map((item, index) => ({
      item,
      index: startIndex + index,
      style: {
        position: 'absolute',
        top: (startIndex + index) * itemHeight,
        left: 0,
        right: 0,
        height: itemHeight,
      },
    }));

    return { startIndex, endIndex, visibleItems, totalHeight };
  }, [items, itemHeight, containerHeight, scrollTop, overscan]);

  // Scroll handler with throttling
  const handleScroll = useCallback((e) => {
    const newScrollTop = e.target.scrollTop;
    // Use requestAnimationFrame for smooth updates
    requestAnimationFrame(() => {
      setScrollTop(newScrollTop);
    });
  }, []);

  // Empty state
  if (items.length === 0) {
    return (
      <div 
        className={`flex items-center justify-center text-slate-400 ${className}`}
        style={{ height: containerHeight }}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`overflow-auto ${className}`}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div 
        style={{ 
          height: totalHeight, 
          position: 'relative',
          willChange: 'transform',
        }}
      >
        {visibleItems.map(({ item, index, style }) => (
          <div key={item.id || item.symbol || index} style={style}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * VirtualTable - Virtual list with table styling
 */
export const VirtualTable = ({
  items,
  columns,
  rowHeight = 52,
  containerHeight = 500,
  headerHeight = 48,
  onRowClick,
  className = '',
  emptyMessage = 'No data available',
}) => {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);

  const { visibleItems, totalHeight } = useMemo(() => {
    const totalHeight = items.length * rowHeight;
    const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - 3);
    const visibleCount = Math.ceil(containerHeight / rowHeight) + 6;
    const endIndex = Math.min(items.length, startIndex + visibleCount);
    
    const visibleItems = items.slice(startIndex, endIndex).map((item, i) => ({
      item,
      index: startIndex + i,
      top: (startIndex + i) * rowHeight,
    }));

    return { visibleItems, totalHeight };
  }, [items, rowHeight, containerHeight, scrollTop]);

  const handleScroll = useCallback((e) => {
    requestAnimationFrame(() => {
      setScrollTop(e.target.scrollTop);
    });
  }, []);

  return (
    <div className={`bg-slate-900/80 border border-slate-700/50 rounded-xl overflow-hidden ${className}`}>
      {/* Fixed Header */}
      <div 
        className="grid bg-slate-800/70 border-b border-slate-700 sticky top-0 z-10"
        style={{ 
          gridTemplateColumns: columns.map((c) => c.width || '1fr').join(' '),
          height: headerHeight,
        }}
      >
        {columns.map((col) => (
          <div
            key={col.key}
            className="px-4 py-3 text-sm font-medium text-slate-300 flex items-center"
            style={{ justifyContent: col.align || 'flex-start' }}
          >
            {col.header}
          </div>
        ))}
      </div>

      {/* Scrollable Body */}
      {items.length === 0 ? (
        <div 
          className="flex items-center justify-center text-slate-400"
          style={{ height: containerHeight - headerHeight }}
        >
          {emptyMessage}
        </div>
      ) : (
        <div
          ref={containerRef}
          className="overflow-auto"
          style={{ height: containerHeight - headerHeight }}
          onScroll={handleScroll}
        >
          <div style={{ height: totalHeight, position: 'relative' }}>
            {visibleItems.map(({ item, index, top }) => (
              <div
                key={item.id || item.symbol || index}
                className={`grid border-b border-slate-800/50 transition-colors ${
                  onRowClick ? 'cursor-pointer hover:bg-slate-800/50' : ''
                } ${index % 2 === 0 ? 'bg-slate-900/30' : 'bg-slate-900/60'}`}
                style={{
                  position: 'absolute',
                  top,
                  left: 0,
                  right: 0,
                  height: rowHeight,
                  gridTemplateColumns: columns.map((c) => c.width || '1fr').join(' '),
                }}
                onClick={() => onRowClick?.(item)}
              >
                {columns.map((col) => (
                  <div
                    key={col.key}
                    className="px-4 flex items-center text-sm"
                    style={{ justifyContent: col.align || 'flex-start' }}
                  >
                    {col.render ? col.render(item[col.key], item, index) : item[col.key]}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * VirtualGrid - For card layouts
 */
export const VirtualGrid = ({
  items,
  columns = 3,
  rowHeight = 200,
  containerHeight = 600,
  gap = 16,
  renderItem,
  className = '',
}) => {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    if (containerRef.current) {
      const observer = new ResizeObserver((entries) => {
        setContainerWidth(entries[0].contentRect.width);
      });
      observer.observe(containerRef.current);
      return () => observer.disconnect();
    }
  }, []);

  const { visibleItems, totalHeight, itemWidth } = useMemo(() => {
    const rowCount = Math.ceil(items.length / columns);
    const totalHeight = rowCount * (rowHeight + gap);
    const itemWidth = (containerWidth - gap * (columns - 1)) / columns;
    
    const startRow = Math.max(0, Math.floor(scrollTop / (rowHeight + gap)) - 1);
    const visibleRows = Math.ceil(containerHeight / (rowHeight + gap)) + 2;
    const endRow = Math.min(rowCount, startRow + visibleRows);
    
    const visibleItems = [];
    for (let row = startRow; row < endRow; row++) {
      for (let col = 0; col < columns; col++) {
        const index = row * columns + col;
        if (index < items.length) {
          visibleItems.push({
            item: items[index],
            index,
            style: {
              position: 'absolute',
              top: row * (rowHeight + gap),
              left: col * (itemWidth + gap),
              width: itemWidth,
              height: rowHeight,
            },
          });
        }
      }
    }

    return { visibleItems, totalHeight, itemWidth };
  }, [items, columns, rowHeight, gap, scrollTop, containerHeight, containerWidth]);

  const handleScroll = useCallback((e) => {
    requestAnimationFrame(() => {
      setScrollTop(e.target.scrollTop);
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className={`overflow-auto ${className}`}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleItems.map(({ item, index, style }) => (
          <div key={item.id || item.symbol || index} style={style}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Hook: Use infinite scroll
 */
export function useInfiniteScroll(loadMore, hasMore, threshold = 200) {
  const [isLoading, setIsLoading] = useState(false);

  const handleScroll = useCallback(
    async (e) => {
      if (isLoading || !hasMore) return;

      const { scrollTop, scrollHeight, clientHeight } = e.target;
      
      if (scrollHeight - scrollTop - clientHeight < threshold) {
        setIsLoading(true);
        await loadMore();
        setIsLoading(false);
      }
    },
    [isLoading, hasMore, loadMore, threshold]
  );

  return { handleScroll, isLoading };
}

export default VirtualList;
