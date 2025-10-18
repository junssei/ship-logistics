import { useState, useEffect } from 'react'
import { useShipments } from '../hooks/useShipments.js'
import { DatabaseService } from '../services/api.js'
import WorkingMap from './WorkingMap.jsx'

const DashboardOverview = ({ onNavigate }) => {
  const [stats, setStats] = useState({
    totalShipments: 0,
    activeShipments: 0,
    deliveredShipments: 0,
    recentShipments: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [statusBreakdown, setStatusBreakdown] = useState([])
  const [monthlyTrend, setMonthlyTrend] = useState([])

  const [recentShipmentsList, setRecentShipmentsList] = useState([])
  const [showTrackingModal, setShowTrackingModal] = useState(false)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [trackingResult, setTrackingResult] = useState(null)
  const [trackingLoading, setTrackingLoading] = useState(false)

  // Fetch real dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true)
      try {
        const dashboardData = await DatabaseService.getDashboardStats()
        setStats({
          totalShipments: dashboardData.totalShipments,
          activeShipments: dashboardData.activeShipments,
          deliveredShipments: dashboardData.deliveredShipments,
          recentShipments: dashboardData.recentShipments
        })
        setStatusBreakdown(dashboardData.statusBreakdown || [])
        setMonthlyTrend(dashboardData.monthlyTrend || [])
        
        // Fetch recent shipments list
        const shipmentsData = await DatabaseService.getAllShipments()
        setRecentShipmentsList(shipmentsData.shipments?.slice(0, 5) || [])
        
        setError(null)
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err)
        setError('Failed to load dashboard data')
        // Keep default values for demo
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'status-delivered'
      case 'in_transit': return 'status-in-transit'
      case 'out_for_delivery': return 'status-out-for-delivery'
      case 'created': return 'status-pending'
      case 'processing': return 'status-processing'
      default: return 'status-default'
    }
  }

  // Quick Action Handlers
  const handleCreateShipment = () => {
    if (onNavigate) {
      onNavigate('shipments', { action: 'create' })
    }
  }

  const handleTrackShipment = async () => {
    if (!trackingNumber.trim()) {
      alert('Please enter a tracking number')
      return
    }

    setTrackingLoading(true)
    try {
      const response = await fetch(`http://localhost:5000/api/tracking/${trackingNumber}`)
      if (response.ok) {
        const data = await response.json()
        setTrackingResult(data)
      } else {
        alert('Tracking number not found')
        setTrackingResult(null)
      }
    } catch (error) {
      console.error('Tracking error:', error)
      alert('Failed to track shipment')
      setTrackingResult(null)
    } finally {
      setTrackingLoading(false)
    }
  }

  const handleViewAllShipments = () => {
    if (onNavigate) {
      onNavigate('shipments')
    }
  }

  const handleManageCustomers = () => {
    if (onNavigate) {
      onNavigate('customers')
    }
  }

  const handleGenerateReport = () => {
    // Generate and download CSV report
    const csvData = recentShipmentsList.map(shipment => ({
      'Tracking Number': shipment.tracking_number || shipment.trackingNumber,
      'Customer': shipment.customer_name || shipment.customer,
      'Status': shipment.status,
      'Created': shipment.created_at || shipment.created,
      'Origin': `${shipment.origin_city || ''}, ${shipment.origin_country || ''}`,
      'Destination': `${shipment.destination_city || ''}, ${shipment.destination_country || ''}`
    }))

    const csvContent = [
      Object.keys(csvData[0] || {}).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `shipments-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="dashboard-overview">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Total Shipments</h3>
            <p className="stat-number">{loading ? '...' : stats.totalShipments.toLocaleString()}</p>
            <span className="stat-change positive">All time</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 12l2 2 4-4"></path>
              <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3"></path>
              <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3"></path>
              <path d="M3 12v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6"></path>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Active Shipments</h3>
            <p className="stat-number">{loading ? '...' : stats.activeShipments}</p>
            <span className="stat-change positive">In transit</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27,6.96 12,12.01 20.73,6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Delivered</h3>
            <p className="stat-number">{loading ? '...' : stats.deliveredShipments}</p>
            <span className="stat-change positive">Completed</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12,6 12,12 16,14"></polyline>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Recent (7 days)</h3>
            <p className="stat-number">{loading ? '...' : stats.recentShipments}</p>
            <span className="stat-change positive">This week</span>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <div className="card-header">
            <h2>Recent Shipments</h2>
            <button className="view-all-button" onClick={handleViewAllShipments}>
              View All
            </button>
          </div>
          <div className="shipments-list">
            {loading ? (
              <div className="loading-state">Loading recent shipments...</div>
            ) : error ? (
              <div className="error-state">Failed to load shipments</div>
            ) : recentShipmentsList.length > 0 ? (
              recentShipmentsList.map(shipment => (
                <div key={shipment.id} className="shipment-item">
                  <div className="shipment-info">
                    <h4>{shipment.tracking_number || shipment.trackingNumber}</h4>
                    <p>{shipment.customer_name || shipment.customer} → {shipment.destination_city || shipment.destination}</p>
                  </div>
                  <div className="shipment-status">
                    <span className={`status-badge ${getStatusColor(shipment.status)}`}>
                      {shipment.status}
                    </span>
                    <small>{shipment.estimated_delivery || shipment.estimatedDelivery || 'TBD'}</small>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No shipments yet. Create your first shipment!</p>
              </div>
            )}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="quick-actions">
            <button className="action-button action-primary" onClick={handleCreateShipment}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Create New Shipment
            </button>
            <button className="action-button action-secondary" onClick={() => setShowTrackingModal(true)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
              Track Shipment
            </button>
            <button className="action-button action-secondary" onClick={handleGenerateReport}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14,2 14,8 20,8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10,9 9,9 8,9"></polyline>
              </svg>
              Generate Report
            </button>
            <button className="action-button action-secondary" onClick={handleViewAllShipments}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3h18v18H3zM9 9h6v6H9z"></path>
              </svg>
              View All Shipments
            </button>
          </div>
        </div>
      </div>

      {/* Dashboard Grid with Map and Performance */}
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <div className="card-header">
            <h2>Delivery Performance</h2>
            <div className="chart-filters">
              <button className="filter-button active">7 Days</button>
              <button className="filter-button">30 Days</button>
              <button className="filter-button">90 Days</button>
            </div>
          </div>
          <div className="chart-container">
            <div className="chart-placeholder">
              <svg width="100%" height="200" viewBox="0 0 800 200">
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3"/>
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
                  </linearGradient>
                </defs>
                <polyline
                  fill="url(#gradient)"
                  stroke="#3b82f6"
                  strokeWidth="2"
                  points="0,150 100,120 200,100 300,80 400,90 500,70 600,60 700,50 800,40"
                />
                <polyline
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2"
                  points="0,150 100,120 200,100 300,80 400,90 500,70 600,60 700,50 800,40"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="dashboard-card dashboard-map-section">
          <WorkingMap 
            shipments={recentShipmentsList}
            height="400px"
          />
        </div>
      </div>

      {/* Tracking Modal */}
      {showTrackingModal && (
        <div className="modal-overlay" onClick={() => setShowTrackingModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Track Shipment</h3>
              <button className="modal-close" onClick={() => setShowTrackingModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="tracking-input-group">
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Enter tracking number (e.g., DHL123456789)"
                  className="tracking-input"
                  onKeyPress={(e) => e.key === 'Enter' && handleTrackShipment()}
                />
                <button 
                  onClick={handleTrackShipment}
                  className="btn-primary"
                  disabled={trackingLoading}
                >
                  {trackingLoading ? 'Tracking...' : 'Track'}
                </button>
              </div>
              
              {trackingResult && (
                <div className="tracking-results">
                  <h4>Tracking Results</h4>
                  <div className="tracking-info">
                    <p><strong>Tracking Number:</strong> {trackingResult.tracking_code}</p>
                    <p><strong>Status:</strong> 
                      <span className={`status-badge ${getStatusColor(trackingResult.status)}`}>
                        {trackingResult.status}
                      </span>
                    </p>
                    <p><strong>Carrier:</strong> {trackingResult.carrier}</p>
                    <p><strong>Est. Delivery:</strong> {trackingResult.est_delivery_date || 'TBD'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardOverview
