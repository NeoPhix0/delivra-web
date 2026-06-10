import React from 'react';

const ResponsiveGrid = ({ children, columns = { mobile: 1, tablet: 2, desktop: 3 }, gap = 16 }) => {
  const gridStyle = {
    display: 'grid',
    gap: `${gap}px`,
    gridTemplateColumns: `repeat(${columns.mobile}, 1fr)`,
    '@media (min-width: 768px)': {
      gridTemplateColumns: `repeat(${columns.tablet}, 1fr)`,
    },
    '@media (min-width: 1024px)': {
      gridTemplateColumns: `repeat(${columns.desktop}, 1fr)`,
    },
  };

  return (
    <div style={gridStyle}>
      {children}
    </div>
  );
};

export default ResponsiveGrid;
