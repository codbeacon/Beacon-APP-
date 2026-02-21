import React, { useState } from 'react';
import './apple-theme.css';

/**
 * Apple-style toggle switch component
 *
 * @param {boolean} checked - Current toggle state
 * @param {function} onChange - Callback when toggle changes
 * @param {boolean} disabled - Whether toggle is disabled
 * @param {boolean} saving - Show saving state
 */
const AppleToggle = ({
  checked = false,
  onChange,
  disabled = false,
  saving = false
}) => {
  const handleChange = (e) => {
    if (!disabled && !saving && onChange) {
      onChange(e.target.checked);
    }
  };

  return (
    <label className={`apple-toggle ${saving ? 'saving' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        disabled={disabled || saving}
      />
      <span className="apple-toggle-slider"></span>
    </label>
  );
};

export default AppleToggle;
