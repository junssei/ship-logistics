import { useState, useEffect } from 'react'

const PackageTracking = () => {
  const [trackingNumber, setTrackingNumber] = useState('')
  const [trackingData, setTrackingData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [allTrackingRecords, setAllTrackingRecords] = useState([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)

  // Fetch all tracking records
  const fetchAllTrackingRecords = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/shipments')
      if (response.ok) {
        const data = await response.json()
        setAllTrackingRecords(data.shipments || [])
      }
    } catch (error) {
      console.error('Failed to fetch tracking records:', error)
    }
  }

  useEffect(() => {
    fetchAllTrackingRecords()
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchAllTrackingRecords()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  // Search for specific tracking number
  const handleTrackPackage = async (e) => {
    e.preventDefault()
    if (!trackingNumber.trim()) {
      setError('Please enter a tracking number')
      return
    }

    setLoading(true)
    setError('')
    setTrackingData(null)

    try {
      const response = await fetch(`http://localhost:5000/api/tracking/${trackingNumber}`)
      if (response.ok) {
        const data = await response.json()
        setTrackingData(data)
      } else if (response.status === 404) {
        setError('Tracking number not found')
      } else {
        setError('Failed to fetch tracking information')
      }
    } catch (error) {
      console.error('Tracking error:', error)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Delete tracking record
  const handleDeleteRecord = async (id) => {
    if (!confirm('Are you sure you want to delete this tracking record?')) {
      return
    }

    try {
      const response = await fetch(`http://localhost:5000/api/shipments/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setAllTrackingRecords(prev => prev.filter(record => record.id !== id))
        // Clear tracking data if it's the deleted record
        if (trackingData && trackingData.id === id) {
          setTrackingData(null)
        }
      } else {
        alert('Failed to delete record')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Failed to delete record')
    }
  }

  // Update tracking status
  const handleUpdateStatus = async (id, newStatus, message = '') => {
    try {
      const response = await fetch(`http://localhost:5000/api/shipments/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: newStatus,
          message: message || `Status updated to ${newStatus.replace('_', ' ').toUpperCase()}`,
          location: {
            city: 'Distribution Center',
            country: 'US'
          }
        })
      })

      if (response.ok) {
        const result = await response.json()
        console.log('Status updated successfully:', result)
        
        // Update local state immediately for better UX
        setAllTrackingRecords(prev => 
          prev.map(record => 
            record.id === id 
              ? { ...record, status: newStatus }
              : record
          )
        )
        
        // Refresh all data from server
        fetchAllTrackingRecords()
        
        // Refresh tracking data if it's the updated record
        if (trackingData && trackingData.id === id) {
          setTrackingNumber(trackingData.tracking_code || trackingData.tracking_number)
          handleTrackPackage({ preventDefault: () => {} })
        }
        
        // Show success message
        alert(`Status successfully updated to ${newStatus.replace('_', ' ').toUpperCase()}`)
      } else {
        const errorText = await response.text()
        console.error('Status update failed:', errorText)
        alert('Failed to update status: ' + errorText)
      }
    } catch (error) {
      console.error('Status update error:', error)
      alert('Network error: Failed to update status')
    }
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'status-delivered'
      case 'in_transit': return 'status-in-transit'
      case 'out_for_delivery': return 'status-out-for-delivery'
      case 'created': return 'status-pending'
      case 'processing': return 'status-processing'
      default: return 'status-default'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString()
  }

  return (
    <div className="package-tracking">
      <div className="tracking-header">
        <h2>Package Tracking & Management</h2>
        <div className="header-actions">
          <button 
            className="btn-primary"
            onClick={() => setShowCreateForm(true)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Create Tracking Record
          </button>
          <button 
            className="btn-refresh"
            onClick={fetchAllTrackingRecords}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path>
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Tracking Search */}
      <div className="tracking-search">
        <form onSubmit={handleTrackPackage} className="search-form">
          <div className="search-input-group">
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Enter tracking number (e.g., DHL123456789)"
              className="tracking-input"
            />
            <button 
              type="submit" 
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Tracking...' : 'Track Package'}
            </button>
          </div>
        </form>

        {error && (
          <div className="error-message">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            {error}
          </div>
        )}
      </div>

      {/* Tracking Results */}
      {trackingData && (
        <div className="tracking-results">
          <div className="tracking-card">
            <div className="tracking-header-info">
              <h3>Tracking Details</h3>
              <div className="tracking-actions">
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleUpdateStatus(trackingData.id, e.target.value)
                      e.target.value = ''
                    }
                  }}
                  className="status-update-select"
                >
                  <option value="">Update Status</option>
                  <option value="created">Created</option>
                  <option value="processing">Processing</option>
                  <option value="in_transit">In Transit</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="exception">Exception</option>
                </select>
                <button
                  onClick={() => handleDeleteRecord(trackingData.id)}
                  className="btn-danger"
                  title="Delete Record"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3,6 5,6 21,6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2 2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="tracking-info">
              <div className="info-grid">
                <div className="info-item">
                  <label>Tracking Number:</label>
                  <span className="tracking-number">{trackingData.tracking_code}</span>
                </div>
                <div className="info-item">
                  <label>Status:</label>
                  <span className={`status-badge ${getStatusColor(trackingData.status)}`}>
                    {trackingData.status}
                  </span>
                </div>
                <div className="info-item">
                  <label>Carrier:</label>
                  <span>{trackingData.carrier}</span>
                </div>
                <div className="info-item">
                  <label>Service:</label>
                  <span>{trackingData.service}</span>
                </div>
                <div className="info-item">
                  <label>Est. Delivery:</label>
                  <span>{trackingData.est_delivery_date || 'TBD'}</span>
                </div>
              </div>
            </div>

            {trackingData.tracking_details && trackingData.tracking_details.length > 0 && (
              <div className="tracking-timeline">
                <h4>Tracking History</h4>
                <div className="timeline">
                  {trackingData.tracking_details.map((event, index) => (
                    <div key={index} className="timeline-item">
                      <div className="timeline-marker"></div>
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <span className="timeline-status">{event.status}</span>
                          <span className="timeline-date">{formatDate(event.datetime)}</span>
                        </div>
                        <p className="timeline-message">{event.message}</p>
                        {event.tracking_location && (
                          <p className="timeline-location">
                            📍 {event.tracking_location.city}, {event.tracking_location.country}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* All Tracking Records Table */}
      <div className="tracking-records">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>All Tracking Records ({allTrackingRecords.length})</h3>
          <div className="auto-refresh-indicator">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path>
            </svg>
            Auto-refresh every 30s
          </div>
        </div>
        <div className="records-table-container">
          <table className="records-table">
            <thead>
              <tr>
                <th>Tracking Number</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Carrier</th>
                <th>Service</th>
                <th>Created</th>
                <th>Est. Delivery</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allTrackingRecords.length > 0 ? (
                allTrackingRecords.map(record => (
                  <tr key={record.id}>
                    <td>
                      <button
                        className="tracking-link"
                        onClick={() => {
                          setTrackingNumber(record.tracking_number)
                          handleTrackPackage({ preventDefault: () => {} })
                        }}
                      >
                        {record.tracking_number}
                      </button>
                    </td>
                    <td>{record.customer_name || 'N/A'}</td>
                    <td>
                      <span className={`status-badge ${getStatusColor(record.status)}`}>
                        {record.status?.replace('_', ' ').toUpperCase() || 'UNKNOWN'}
                      </span>
                    </td>
                    <td>{record.carrier || 'DHL'}</td>
                    <td>{record.service_type || record.service || 'Standard'}</td>
                    <td>{formatDate(record.created_at)}</td>
                    <td>{record.estimated_delivery || formatDate(record.est_delivery_date) || 'TBD'}</td>
                    <td>
                      <div className="record-actions">
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              handleUpdateStatus(record.id, e.target.value)
                              e.target.value = ''
                            }
                          }}
                          className="mini-select"
                          title="Update Status"
                        >
                          <option value="">Status</option>
                          <option value="created">Created</option>
                          <option value="processing">Processing</option>
                          <option value="in_transit">In Transit</option>
                          <option value="out_for_delivery">Out for Delivery</option>
                          <option value="delivered">Delivered</option>
                          <option value="exception">Exception</option>
                        </select>
                        <button
                          onClick={() => handleDeleteRecord(record.id)}
                          className="action-btn delete-btn"
                          title="Delete Record"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3,6 5,6 21,6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2 2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="empty-row">
                    <div className="empty-state">
                      <p>No tracking records found. Create your first shipment!</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default PackageTracking
