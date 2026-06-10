import React from 'react';

const Docs = () => {
  return (
    <div className="page-shell">
      <div className="container">
        <h1 className="page-title">Docs</h1>
        <p className="page-subtitle">Guides and documentation.</p>
        <div className="site-card" style={{ padding: 24 }}>
          <h2 style={{ marginBottom: 10 }}>Getting started</h2>
          <p style={{ marginBottom: 0 }}>
            Tell me the sections you want (API, tracking, roles, pricing), and I’ll structure the docs.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Docs;

