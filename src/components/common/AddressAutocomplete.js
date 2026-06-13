import React, { useState, useCallback, useRef } from 'react';
import { geolocationService } from '../../services/api';

const styles = {
  container: { position: 'relative', width: '100%' },
  input: {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    border: '1px solid #ddd',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    zIndex: 1000,
    maxHeight: '200px',
    overflowY: 'auto',
    marginTop: '4px',
  },
  item: {
    padding: '10px 12px',
    cursor: 'pointer',
    fontSize: '13px',
    borderBottom: '1px solid #f0f0f0',
    color: '#333',
  },
  itemHover: { backgroundColor: '#f5f5f5' },
  loading: { padding: '10px 12px', fontSize: '13px', color: '#999' },
  noResults: { padding: '10px 12px', fontSize: '13px', color: '#999' },
};

export default function AddressAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = 'Search address...',
  name,
  required
}) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const debounceRef = useRef(null);

  const handleChange = useCallback((e) => {
    const query = e.target.value;
    onChange(query);
    setShowDropdown(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 3) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await geolocationService.searchAddress(query);
        setResults(Array.isArray(data) ? data : []);
        setShowDropdown(true);
      } catch (err) {
        console.error('Address search error:', err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  }, [onChange]);

  const handleSelect = (result) => {
    onChange(result.display_name);
    onSelect({
      address: result.display_name,
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
    });
    setResults([]);
    setShowDropdown(false);
  };

  const handleBlur = () => {
    setTimeout(() => setShowDropdown(false), 150);
  };

  return (
    <div style={styles.container}>
      <input
        type="text"
        name={name}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={() => results.length > 0 && setShowDropdown(true)}
        placeholder={placeholder}
        style={styles.input}
        required={required}
        autoComplete="off"
      />
      {showDropdown && (
        <div style={styles.dropdown}>
          {loading && <div style={styles.loading}>Searching...</div>}
          {!loading && results.length === 0 && value.length >= 3 && (
            <div style={styles.noResults}>No results found</div>
          )}
          {!loading && results.map((result, index) => (
            <div
              key={index}
              style={{
                ...styles.item,
                ...(hoveredIndex === index ? styles.itemHover : {}),
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(-1)}
              onMouseDown={() => handleSelect(result)}
            >
              📍 {result.display_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}