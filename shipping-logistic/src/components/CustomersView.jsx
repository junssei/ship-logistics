import { useState } from 'react'

const CustomersView = () => {
  const [customers] = useState([
    {
      id: 'CUST001',
      name: 'Acme Corporation',
      email: 'contact@acme.com',
      phone: '+1 (555) 123-4567',
      totalShipments: 156,
      totalSpent: 45230,
      status: 'Active',
      joinDate: '2023-03-15',
      lastOrder: '2024-10-12'
    },
    {
      id: 'CUST002',
      name: 'Tech Solutions Inc.',
      email: 'orders@techsolutions.com',
      phone: '+1 (555) 987-6543',
      totalShipments: 89,
      totalSpent: 28750,
      status: 'Active',
      joinDate: '2023-07-22',
      lastOrder: '2024-10-11'
    },
    {
      id: 'CUST003',
      name: 'Global Industries',
      email: 'shipping@global.com',
      phone: '+1 (555) 456-7890',
      totalShipments: 234,
      totalSpent: 67890,
      status: 'Premium',
      joinDate: '2022-11-08',
      lastOrder: '2024-10-13'
    },
    {
      id: 'CUST004',
      name: 'StartUp Co.',
      email: 'hello@startup.co',
      phone: '+1 (555) 321-9876',
      totalShipments: 23,
      totalSpent: 8450,
      status: 'Active',
      joinDate: '2024-01-12',
      lastOrder: '2024-10-09'
    },
    {
      id: 'CUST005',
      name: 'Enterprise Corp',
      email: 'logistics@enterprise.com',
      phone: '+1 (555) 654-3210',
      totalShipments: 445,
      totalSpent: 125600,
      status: 'Premium',
      joinDate: '2022-05-03',
      lastOrder: '2024-10-14'
    }
  ])

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false)

  const getStatusColor = (status) => {
    switch (status) {
      case 'Premium': return 'status-premium'
      case 'Active': return 'status-active'
      case 'Inactive': return 'status-inactive'
      default: return 'status-default'
    }
  }

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="customers-view">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Customer Management</h1>
          <p>Manage your customer relationships</p>
        </div>
        <button 
          className="primary-button"
          onClick={() => setShowNewCustomerModal(true)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add Customer
        </button>
      </div>

      <div className="customer-stats">
        <div className="stat-card">
          <div className="stat-icon stat-icon-blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{customers.length}</h3>
            <p>Total Customers</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-green">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22,4 12,14.01 9,11.01"></polyline>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{customers.filter(c => c.status === 'Active').length}</h3>
            <p>Active Customers</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-purple">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="13,2 3,14 12,14 11,22 21,10 12,10"></polygon>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{customers.filter(c => c.status === 'Premium').length}</h3>
            <p>Premium Customers</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-orange">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div className="stat-content">
            <h3>${customers.reduce((sum, c) => sum + c.totalSpent, 0).toLocaleString()}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
      </div>

      <div className="filters-section">
        <div className="search-container">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            placeholder="Search customers by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Status</option>
          <option value="Active">Active</option>
          <option value="Premium">Premium</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button className="filter-button">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"></polygon>
          </svg>
          More Filters
        </button>
      </div>

      <div className="customers-grid">
        {filteredCustomers.map((customer) => (
          <div key={customer.id} className="customer-card">
            <div className="customer-header">
              <div className="customer-avatar">
                {customer.name.charAt(0)}
              </div>
              <div className="customer-info">
                <h3>{customer.name}</h3>
                <span className={`status-badge ${getStatusColor(customer.status)}`}>
                  {customer.status}
                </span>
              </div>
              <div className="customer-actions">
                <button className="action-btn" title="Edit">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button className="action-btn" title="More">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="1"></circle>
                    <circle cx="12" cy="5" r="1"></circle>
                    <circle cx="12" cy="19" r="1"></circle>
                  </svg>
                </button>
              </div>
            </div>

            <div className="customer-details">
              <div className="detail-row">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <span>{customer.email}</span>
              </div>
              <div className="detail-row">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                <span>{customer.phone}</span>
              </div>
            </div>

            <div className="customer-stats-row">
              <div className="stat-item">
                <span className="stat-value">{customer.totalShipments}</span>
                <span className="stat-label">Shipments</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">${customer.totalSpent.toLocaleString()}</span>
                <span className="stat-label">Total Spent</span>
              </div>
            </div>

            <div className="customer-footer">
              <div className="join-date">
                <span>Joined: {customer.joinDate}</span>
              </div>
              <div className="last-order">
                <span>Last Order: {customer.lastOrder}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showNewCustomerModal && (
        <div className="modal-overlay" onClick={() => setShowNewCustomerModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Customer</h2>
              <button 
                className="close-button"
                onClick={() => setShowNewCustomerModal(false)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-content">
              <p>New customer form would go here...</p>
              <div className="modal-actions">
                <button 
                  className="secondary-button"
                  onClick={() => setShowNewCustomerModal(false)}
                >
                  Cancel
                </button>
                <button className="primary-button">Add Customer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomersView
