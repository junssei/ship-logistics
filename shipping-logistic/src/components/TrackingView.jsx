import { useState } from 'react'
import { useTracking } from '../hooks/useTracking.js'
import WorkingMap from './WorkingMap.jsx'

const TrackingView = () => {
  const [trackingNumber, setTrackingNumber] = useState('')
  const { trackingData, loading, error, trackPackage, clearTracking } = useTracking()

  const mockTrackingData = {
    trackingNumber: 'TN123456789',
    status: 'In Transit',
    estimatedDelivery: '2024-10-15',
    currentLocation: 'Denver, CO Distribution Center',
    shipment: {
      origin: 'Los Angeles, CA',
      destination: 'New York, NY',
      service: 'Express Delivery',
      weight: '15.5 lbs',
      dimensions: '12" x 8" x 6"'
    },
    timeline: [
      {
        date: '2024-10-12',
        time: '09:15 AM',
        status: 'Package Picked Up',
        location: 'Los Angeles, CA',
        description: 'Package has been picked up from sender'
      },
      {
        date: '2024-10-12',
        time: '02:30 PM',
        status: 'Departed Facility',
        location: 'Los Angeles, CA Distribution Center',
        description: 'Package departed from Los Angeles facility'
      },
      {
        date: '2024-10-13',
        time: '08:45 AM',
        status: 'In Transit',
        location: 'Phoenix, AZ Distribution Center',
        description: 'Package arrived at Phoenix facility'
      },
      {
        date: '2024-10-13',
        time: '11:20 AM',
        status: 'In Transit',
        location: 'Phoenix, AZ Distribution Center',
        description: 'Package departed from Phoenix facility'
      },
      {
        date: '2024-10-14',
        time: '07:30 AM',
        status: 'In Transit',
        location: 'Denver, CO Distribution Center',
        description: 'Package arrived at Denver facility - Current Location'
      }
    ]
  }

  const handleTrackingSearch = async () => {
    if (trackingNumber.trim()) {
      try {
        await trackPackage(trackingNumber)
      } catch (err) {
        console.error('Tracking failed:', err)
      }
    }
  }

  const handleClearTracking = () => {
    clearTracking()
    setTrackingNumber('')
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Package Picked Up':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20,6 9,17 4,12"></polyline>
          </svg>
        )
      case 'Departed Facility':
      case 'In Transit':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 3h5v5"></path>
            <path d="M8 3H3v5"></path>
            <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"></path>
            <path d="m15 9 6-6"></path>
            <path d="M9 21h10a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2.5"></path>
          </svg>
        )
      case 'Out for Delivery':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
        )
      case 'Delivered':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22,4 12,14.01 9,11.01"></polyline>
          </svg>
        )
      default:
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        )
    }
  }

  return (
    <div className="tracking-view">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Package Tracking</h1>
          <p>Track your shipments in real-time</p>
        </div>
      </div>

      <div className="tracking-search-section">
        <div className="tracking-search-card">
          <h2>Track Your Package</h2>
          <div className="tracking-input-group">
            <input
              type="text"
              placeholder="Enter tracking number (e.g., TN123456789)"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className="tracking-input"
              onKeyPress={(e) => e.key === 'Enter' && handleTrackingSearch()}
            />
            <button 
              className="track-button"
              onClick={handleTrackingSearch}
              disabled={loading || !trackingNumber.trim()}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
              {loading ? 'Tracking...' : 'Track Package'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>Error tracking package: {error}</span>
          <button onClick={handleClearTracking} className="retry-button">Clear</button>
        </div>
      )}

      {(trackingData || (!trackingData && !error)) && (
        <div className="tracking-results">
          <div className="tracking-summary-card">
            <div className="summary-header">
              <div className="tracking-info">
                <h3>Tracking Number: {(trackingData || mockTrackingData).trackingNumber}</h3>
                <div className="status-info">
                  <span className="status-badge status-in-transit">{(trackingData || mockTrackingData).status}</span>
                  <span className="current-location">Currently at: {(trackingData || mockTrackingData).currentLocation}</span>
                </div>
              </div>
              <div className="delivery-info">
                <div className="delivery-date">
                  <span className="label">Estimated Delivery</span>
                  <span className="date">{(trackingData || mockTrackingData).estimatedDelivery}</span>
                </div>
              </div>
            </div>

            <div className="shipment-details">
              <div className="detail-item">
                <span className="label">From:</span>
                <span className="value">{(trackingData || mockTrackingData).shipment.origin}</span>
              </div>
              <div className="detail-item">
                <span className="label">To:</span>
                <span className="value">{(trackingData || mockTrackingData).shipment.destination}</span>
              </div>
              <div className="detail-item">
                <span className="label">Service:</span>
                <span className="value">{(trackingData || mockTrackingData).shipment.service}</span>
              </div>
              <div className="detail-item">
                <span className="label">Weight:</span>
                <span className="value">{(trackingData || mockTrackingData).shipment.weight}</span>
              </div>
              <div className="detail-item">
                <span className="label">Dimensions:</span>
                <span className="value">{(trackingData || mockTrackingData).shipment.dimensions}</span>
              </div>
            </div>
          </div>

          <div className="tracking-timeline-card">
            <h3>Tracking Timeline</h3>
            <div className="timeline">
              {(trackingData || mockTrackingData).timeline.map((event, index) => (
                <div key={index} className="timeline-item">
                  <div className="timeline-marker">
                    <div className="timeline-icon">
                      {getStatusIcon(event.status)}
                    </div>
                    <div className="timeline-line"></div>
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <h4>{event.status}</h4>
                      <div className="timeline-datetime">
                        <span className="date">{event.date}</span>
                        <span className="time">{event.time}</span>
                      </div>
                    </div>
                    <div className="timeline-location">{event.location}</div>
                    <div className="timeline-description">{event.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="tracking-map-card">
            <WorkingMap 
              shipments={[]}
              height="350px"
            />
          </div>
        </div>
      )}

      <div className="quick-track-section">
        <h3>Recent Tracking Searches</h3>
        <div className="recent-searches">
          <div className="recent-search-item">
            <div className="search-info">
              <span className="tracking-number">TN987654321</span>
              <span className="search-status">Delivered</span>
            </div>
            <button className="retrack-button">Track Again</button>
          </div>
          <div className="recent-search-item">
            <div className="search-info">
              <span className="tracking-number">TN456789123</span>
              <span className="search-status">Out for Delivery</span>
            </div>
            <button className="retrack-button">Track Again</button>
          </div>
          <div className="recent-search-item">
            <div className="search-info">
              <span className="tracking-number">TN789123456</span>
              <span className="search-status">In Transit</span>
            </div>
            <button className="retrack-button">Track Again</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TrackingView
