import React, { useState, useEffect } from 'react';

/**
 * Debounces typing so we don't fire an API request on every keystroke —
 * only after the user pauses for 400ms.
 */
export default function SearchBar({ value, onChange }) {
  const [text, setText] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (text !== value) onChange(text);
    }, 400);
    return () => clearTimeout(timeout);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <input
      className="search-bar"
      type="text"
      placeholder="Search products..."
      value={text}
      onChange={(e) => setText(e.target.value)}
    />
  );
}
