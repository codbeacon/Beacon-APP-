import React, { useState, useContext } from 'react';
import { StoreContext } from '../Context/Store';
import AppleToggle from './AppleToggle';
import Api from '../Services/Api';
import './apple-theme.css';

/**
 * Apple-style feature card with toggle switch
 *
 * @param {string} title - Feature title
 * @param {string} description - Feature description
 * @param {string} icon - Emoji icon for the feature
 * @param {string} iconBg - Background color for icon
 * @param {string} settingKey - Primary setting key to toggle
 * @param {string} secondaryKey - Secondary setting key (optional)
 * @param {string} statsLabel - Label for stats badge
 * @param {number|string} statsValue - Value to display in stats
 * @param {function} onConfigure - Callback when Configure is clicked
 * @param {number} tabIndex - Tab index to navigate to on configure
 */
const FeatureCard = ({
  title,
  description,
  icon = '⚡',
  iconBg = '#007AFF',
  settingKey,
  secondaryKey,
  statsLabel,
  statsValue,
  onConfigure,
  tabIndex
}) => {
  const {
    setting: [setting, setSetting],
    tab: [, setTab]
  } = useContext(StoreContext);

  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Check if feature is enabled (either primary or secondary key)
  const isEnabled = setting[settingKey] === true ||
    (secondaryKey && setting[secondaryKey] === true);

  const handleToggle = async (newValue) => {
    setSaving(true);

    // Create updated setting object
    const updatedSetting = {
      ...setting,
      [settingKey]: newValue
    };

    // If turning off, also turn off secondary key
    if (!newValue && secondaryKey) {
      updatedSetting[secondaryKey] = false;
    }

    // Optimistic UI update
    setSetting(updatedSetting);

    try {
      // Rails controller expects settings wrapped in 'setting' key
      await Api.post('/settings', { setting: updatedSetting });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 600);
    } catch (error) {
      // Revert on error
      setSetting(setting);
      console.error('Failed to save setting:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleConfigure = () => {
    if (onConfigure) {
      onConfigure();
    } else if (tabIndex !== undefined) {
      setTab(tabIndex);
    }
  };

  return (
    <div className={`feature-card ${showSuccess ? 'apple-success-flash' : ''}`}>
      <div className="feature-card-header">
        <h3 className="feature-card-title">
          <span
            className="feature-card-icon"
            style={{ backgroundColor: iconBg + '20', color: iconBg }}
          >
            {icon}
          </span>
          {title}
        </h3>
        <AppleToggle
          checked={isEnabled}
          onChange={handleToggle}
          saving={saving}
        />
      </div>

      <p className="feature-card-description">
        {description}
      </p>

      {statsValue !== undefined && (
        <div className={`feature-card-stats ${isEnabled ? 'success' : ''}`}>
          {isEnabled ? '✓' : '○'} {statsLabel}: <strong>{statsValue}</strong>
        </div>
      )}

      <span className="feature-card-link" onClick={handleConfigure}>
        Configure →
      </span>
    </div>
  );
};

export default FeatureCard;
