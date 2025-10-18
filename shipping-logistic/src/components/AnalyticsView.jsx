import { useState } from 'react'

const AnalyticsView = () => {
  const [timeRange, setTimeRange] = useState('30days')

  const analyticsData = {
    summary: {
      totalRevenue: 125420,
      totalShipments: 1247,
      avgDeliveryTime: 2.8,
      customerSatisfaction: 94.5
    },
    chartData: {
      shipments: [45, 52, 38, 65, 72, 58, 69, 75, 82, 68, 91, 88],
      revenue: [8500, 9200, 7800, 10500, 11200, 9800, 10800, 12000, 13200, 11800, 14500, 14200]
    }
  }

  return (
    <div className="analytics-view">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Analytics & Reports</h1>
          <p>Track performance and business insights</p>
        </div>
        <div className="time-range-selector">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="time-range-select"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="1year">Last Year</option>
          </select>
        </div>
      </div>

      <div className="analytics-summary">
        <div className="summary-card">
          <div className="summary-icon summary-icon-green">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div className="summary-content">
            <h3>${analyticsData.summary.totalRevenue.toLocaleString()}</h3>
            <p>Total Revenue</p>
            <span className="summary-change positive">+15.3% vs last period</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon summary-icon-blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 3h5v5"></path>
              <path d="M8 3H3v5"></path>
              <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"></path>
              <path d="m15 9 6-6"></path>
              <path d="M9 21h10a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2.5"></path>
            </svg>
          </div>
          <div className="summary-content">
            <h3>{analyticsData.summary.totalShipments.toLocaleString()}</h3>
            <p>Total Shipments</p>
            <span className="summary-change positive">+8.7% vs last period</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon summary-icon-orange">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12,6 12,12 16,14"></polyline>
            </svg>
          </div>
          <div className="summary-content">
            <h3>{analyticsData.summary.avgDeliveryTime} days</h3>
            <p>Avg Delivery Time</p>
            <span className="summary-change negative">+0.2 days vs last period</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon summary-icon-purple">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div className="summary-content">
            <h3>{analyticsData.summary.customerSatisfaction}%</h3>
            <p>Customer Satisfaction</p>
            <span className="summary-change positive">+2.1% vs last period</span>
          </div>
        </div>
      </div>

      <div className="analytics-charts">
        <div className="chart-card">
          <div className="chart-header">
            <h3>Shipment Volume</h3>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-color legend-blue"></span>
                Shipments
              </span>
            </div>
          </div>
          <div className="chart-container">
            <svg width="100%" height="300" viewBox="0 0 800 300">
              <defs>
                <linearGradient id="shipmentGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3"/>
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <polyline
                fill="url(#shipmentGradient)"
                stroke="#3b82f6"
                strokeWidth="3"
                points="50,250 120,220 190,240 260,180 330,150 400,170 470,140 540,120 610,100 680,130 750,80 820,90"
              />
              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="3"
                points="50,250 120,220 190,240 260,180 330,150 400,170 470,140 540,120 610,100 680,130 750,80 820,90"
              />
              {analyticsData.chartData.shipments.map((value, index) => (
                <circle
                  key={index}
                  cx={50 + index * 70}
                  cy={250 - (value * 2)}
                  r="4"
                  fill="#3b82f6"
                />
              ))}
            </svg>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3>Revenue Trend</h3>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-color legend-green"></span>
                Revenue
              </span>
            </div>
          </div>
          <div className="chart-container">
            <svg width="100%" height="300" viewBox="0 0 800 300">
              <defs>
                <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.3"/>
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <polyline
                fill="url(#revenueGradient)"
                stroke="#10b981"
                strokeWidth="3"
                points="50,200 120,180 190,210 260,140 330,120 400,150 470,110 540,90 610,70 680,100 750,50 820,60"
              />
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                points="50,200 120,180 190,210 260,140 330,120 400,150 470,110 540,90 610,70 680,100 750,50 820,60"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="analytics-details">
        <div className="detail-card">
          <h3>Top Destinations</h3>
          <div className="destination-list">
            <div className="destination-item">
              <span className="destination-name">New York, NY</span>
              <div className="destination-bar">
                <div className="destination-fill" style={{width: '85%'}}></div>
              </div>
              <span className="destination-count">234</span>
            </div>
            <div className="destination-item">
              <span className="destination-name">Los Angeles, CA</span>
              <div className="destination-bar">
                <div className="destination-fill" style={{width: '72%'}}></div>
              </div>
              <span className="destination-count">198</span>
            </div>
            <div className="destination-item">
              <span className="destination-name">Chicago, IL</span>
              <div className="destination-bar">
                <div className="destination-fill" style={{width: '68%'}}></div>
              </div>
              <span className="destination-count">187</span>
            </div>
            <div className="destination-item">
              <span className="destination-name">Houston, TX</span>
              <div className="destination-bar">
                <div className="destination-fill" style={{width: '55%'}}></div>
              </div>
              <span className="destination-count">152</span>
            </div>
            <div className="destination-item">
              <span className="destination-name">Miami, FL</span>
              <div className="destination-bar">
                <div className="destination-fill" style={{width: '48%'}}></div>
              </div>
              <span className="destination-count">132</span>
            </div>
          </div>
        </div>

        <div className="detail-card">
          <h3>Service Performance</h3>
          <div className="service-metrics">
            <div className="metric-item">
              <div className="metric-header">
                <span className="metric-name">Express Delivery</span>
                <span className="metric-percentage">94.2%</span>
              </div>
              <div className="metric-bar">
                <div className="metric-fill metric-fill-green" style={{width: '94.2%'}}></div>
              </div>
              <span className="metric-description">On-time delivery rate</span>
            </div>
            <div className="metric-item">
              <div className="metric-header">
                <span className="metric-name">Standard Delivery</span>
                <span className="metric-percentage">91.8%</span>
              </div>
              <div className="metric-bar">
                <div className="metric-fill metric-fill-blue" style={{width: '91.8%'}}></div>
              </div>
              <span className="metric-description">On-time delivery rate</span>
            </div>
            <div className="metric-item">
              <div className="metric-header">
                <span className="metric-name">Economy Delivery</span>
                <span className="metric-percentage">88.5%</span>
              </div>
              <div className="metric-bar">
                <div className="metric-fill metric-fill-orange" style={{width: '88.5%'}}></div>
              </div>
              <span className="metric-description">On-time delivery rate</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsView
