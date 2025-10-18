import { useState } from 'react'

const SettingsView = () => {
  const [activeTab, setActiveTab] = useState('general')
  const [settings, setSettings] = useState({
    general: {
      companyName: 'ShipLogistics Inc.',
      email: 'admin@shiplogistics.com',
      phone: '+1 (555) 123-4567',
      address: '123 Business Ave, Suite 100',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      timezone: 'America/New_York'
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      deliveryUpdates: true,
      weeklyReports: true,
      systemAlerts: true
    },
    shipping: {
      defaultService: 'standard',
      autoTrackingEmails: true,
      requireSignature: false,
      insuranceDefault: false,
      maxWeight: 70,
      maxDimensions: '48x48x48'
    }
  })

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }))
  }

  const tabs = [
    { id: 'general', label: 'General', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
      </svg>
    )},
    { id: 'notifications', label: 'Notifications', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
      </svg>
    )},
    { id: 'shipping', label: 'Shipping', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 3h5v5"></path>
        <path d="M8 3H3v5"></path>
        <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"></path>
        <path d="m15 9 6-6"></path>
        <path d="M9 21h10a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2.5"></path>
      </svg>
    )},
    { id: 'security', label: 'Security', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      </svg>
    )}
  ]

  const renderGeneralSettings = () => (
    <div className="settings-section">
      <h3>Company Information</h3>
      <div className="form-grid">
        <div className="form-group">
          <label>Company Name</label>
          <input
            type="text"
            value={settings.general.companyName}
            onChange={(e) => handleSettingChange('general', 'companyName', e.target.value)}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            value={settings.general.email}
            onChange={(e) => handleSettingChange('general', 'email', e.target.value)}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label>Phone Number</label>
          <input
            type="tel"
            value={settings.general.phone}
            onChange={(e) => handleSettingChange('general', 'phone', e.target.value)}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label>Timezone</label>
          <select
            value={settings.general.timezone}
            onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
            className="form-select"
          >
            <option value="America/New_York">Eastern Time</option>
            <option value="America/Chicago">Central Time</option>
            <option value="America/Denver">Mountain Time</option>
            <option value="America/Los_Angeles">Pacific Time</option>
          </select>
        </div>
        <div className="form-group full-width">
          <label>Address</label>
          <input
            type="text"
            value={settings.general.address}
            onChange={(e) => handleSettingChange('general', 'address', e.target.value)}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label>City</label>
          <input
            type="text"
            value={settings.general.city}
            onChange={(e) => handleSettingChange('general', 'city', e.target.value)}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label>State</label>
          <input
            type="text"
            value={settings.general.state}
            onChange={(e) => handleSettingChange('general', 'state', e.target.value)}
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label>ZIP Code</label>
          <input
            type="text"
            value={settings.general.zipCode}
            onChange={(e) => handleSettingChange('general', 'zipCode', e.target.value)}
            className="form-input"
          />
        </div>
      </div>
    </div>
  )

  const renderNotificationSettings = () => (
    <div className="settings-section">
      <h3>Notification Preferences</h3>
      <div className="toggle-list">
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>Email Notifications</h4>
            <p>Receive notifications via email</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.notifications.emailNotifications}
              onChange={(e) => handleSettingChange('notifications', 'emailNotifications', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>SMS Notifications</h4>
            <p>Receive notifications via SMS</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.notifications.smsNotifications}
              onChange={(e) => handleSettingChange('notifications', 'smsNotifications', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>Push Notifications</h4>
            <p>Receive browser push notifications</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.notifications.pushNotifications}
              onChange={(e) => handleSettingChange('notifications', 'pushNotifications', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>Delivery Updates</h4>
            <p>Get notified about delivery status changes</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.notifications.deliveryUpdates}
              onChange={(e) => handleSettingChange('notifications', 'deliveryUpdates', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>Weekly Reports</h4>
            <p>Receive weekly performance reports</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.notifications.weeklyReports}
              onChange={(e) => handleSettingChange('notifications', 'weeklyReports', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>System Alerts</h4>
            <p>Get notified about system issues</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.notifications.systemAlerts}
              onChange={(e) => handleSettingChange('notifications', 'systemAlerts', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>
    </div>
  )

  const renderShippingSettings = () => (
    <div className="settings-section">
      <h3>Shipping Defaults</h3>
      <div className="form-grid">
        <div className="form-group">
          <label>Default Service</label>
          <select
            value={settings.shipping.defaultService}
            onChange={(e) => handleSettingChange('shipping', 'defaultService', e.target.value)}
            className="form-select"
          >
            <option value="economy">Economy</option>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </div>
        <div className="form-group">
          <label>Max Weight (lbs)</label>
          <input
            type="number"
            value={settings.shipping.maxWeight}
            onChange={(e) => handleSettingChange('shipping', 'maxWeight', parseInt(e.target.value))}
            className="form-input"
          />
        </div>
        <div className="form-group full-width">
          <label>Max Dimensions (LxWxH inches)</label>
          <input
            type="text"
            value={settings.shipping.maxDimensions}
            onChange={(e) => handleSettingChange('shipping', 'maxDimensions', e.target.value)}
            className="form-input"
            placeholder="48x48x48"
          />
        </div>
      </div>
      
      <div className="toggle-list">
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>Auto Tracking Emails</h4>
            <p>Automatically send tracking emails to customers</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.shipping.autoTrackingEmails}
              onChange={(e) => handleSettingChange('shipping', 'autoTrackingEmails', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>Require Signature</h4>
            <p>Require signature for all deliveries by default</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.shipping.requireSignature}
              onChange={(e) => handleSettingChange('shipping', 'requireSignature', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="toggle-item">
          <div className="toggle-info">
            <h4>Insurance Default</h4>
            <p>Add insurance to shipments by default</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.shipping.insuranceDefault}
              onChange={(e) => handleSettingChange('shipping', 'insuranceDefault', e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>
    </div>
  )

  const renderSecuritySettings = () => (
    <div className="settings-section">
      <h3>Security Settings</h3>
      <div className="security-options">
        <div className="security-item">
          <h4>Change Password</h4>
          <p>Update your account password</p>
          <button className="secondary-button">Change Password</button>
        </div>
        <div className="security-item">
          <h4>Two-Factor Authentication</h4>
          <p>Add an extra layer of security to your account</p>
          <button className="primary-button">Enable 2FA</button>
        </div>
        <div className="security-item">
          <h4>API Keys</h4>
          <p>Manage your API keys for integrations</p>
          <button className="secondary-button">Manage Keys</button>
        </div>
        <div className="security-item">
          <h4>Login History</h4>
          <p>View recent login activity</p>
          <button className="secondary-button">View History</button>
        </div>
      </div>
    </div>
  )

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'general': return renderGeneralSettings()
      case 'notifications': return renderNotificationSettings()
      case 'shipping': return renderShippingSettings()
      case 'security': return renderSecuritySettings()
      default: return renderGeneralSettings()
    }
  }

  return (
    <div className="settings-view">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Settings</h1>
          <p>Manage your account and application preferences</p>
        </div>
      </div>

      <div className="settings-container">
        <div className="settings-sidebar">
          <nav className="settings-nav">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`settings-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="settings-content">
          {renderActiveTab()}
          
          <div className="settings-actions">
            <button className="secondary-button">Reset to Defaults</button>
            <button className="primary-button">Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsView
