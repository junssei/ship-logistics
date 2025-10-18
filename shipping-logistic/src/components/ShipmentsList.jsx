import { useState, useEffect } from 'react'
import { useShipments } from '../hooks/useShipments.js'

// Shipment Creation/Edit Form Component
const ShipmentForm = ({ shipment, onShipmentCreated, onCancel }) => {
  const [formData, setFormData] = useState({
    // Customer Information
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    
    // Origin Address
    origin_address: '',
    origin_city: '',
    origin_state: '',
    origin_country: 'US',
    origin_postal_code: '',
    
    // Destination Address
    destination_address: '',
    destination_city: '',
    destination_state: '',
    destination_country: 'US',
    destination_postal_code: '',
    
    // Package Details
    weight: '',
    length: '',
    width: '',
    height: '',
    declared_value: '100',
    currency: 'USD',
    description: 'General goods',
    service_type: 'DHL Express'
  })
  
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState(1)
  const isEditing = !!shipment

  // Populate form with existing shipment data for editing
  useEffect(() => {
    if (shipment) {
      setFormData({
        customer_name: shipment.customer_name || shipment.customer || '',
        customer_email: shipment.customer_email || '',
        customer_phone: shipment.customer_phone || '',
        origin_address: shipment.origin_address || '',
        origin_city: shipment.origin_city || '',
        origin_state: shipment.origin_state || '',
        origin_country: shipment.origin_country || 'US',
        origin_postal_code: shipment.origin_postal_code || '',
        destination_address: shipment.destination_address || '',
        destination_city: shipment.destination_city || '',
        destination_state: shipment.destination_state || '',
        destination_country: shipment.destination_country || 'US',
        destination_postal_code: shipment.destination_postal_code || '',
        weight: shipment.weight?.toString() || '',
        length: shipment.length?.toString() || '',
        width: shipment.width?.toString() || '',
        height: shipment.height?.toString() || '',
        declared_value: shipment.declared_value?.toString() || '100',
        currency: shipment.currency || 'USD',
        description: shipment.description || 'General goods',
        service_type: shipment.service_type || 'DHL Express'
      })
    }
  }, [shipment])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateStep = (stepNumber) => {
    const newErrors = {}
    
    if (stepNumber === 1) {
      if (!formData.customer_name.trim()) {
        newErrors.customer_name = 'Customer name is required'
      }
      if (formData.customer_email && !/\S+@\S+\.\S+/.test(formData.customer_email)) {
        newErrors.customer_email = 'Please enter a valid email address'
      }
    }
    
    if (stepNumber === 2) {
      if (!formData.origin_address.trim()) newErrors.origin_address = 'Origin address is required'
      if (!formData.origin_city.trim()) newErrors.origin_city = 'Origin city is required'
      if (!formData.origin_country.trim()) newErrors.origin_country = 'Origin country is required'
      if (!formData.origin_postal_code.trim()) newErrors.origin_postal_code = 'Origin postal code is required'
    }
    
    if (stepNumber === 3) {
      if (!formData.destination_address.trim()) newErrors.destination_address = 'Destination address is required'
      if (!formData.destination_city.trim()) newErrors.destination_city = 'Destination city is required'
      if (!formData.destination_country.trim()) newErrors.destination_country = 'Destination country is required'
      if (!formData.destination_postal_code.trim()) newErrors.destination_postal_code = 'Destination postal code is required'
    }
    
    if (stepNumber === 4) {
      if (!formData.weight || formData.weight <= 0) newErrors.weight = 'Weight must be greater than 0'
      if (!formData.length || formData.length <= 0) newErrors.length = 'Length must be greater than 0'
      if (!formData.width || formData.width <= 0) newErrors.width = 'Width must be greater than 0'
      if (!formData.height || formData.height <= 0) newErrors.height = 'Height must be greater than 0'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    setStep(prev => prev - 1)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateStep(4)) return
    
    setLoading(true)
    setErrors({}) // Clear previous errors
    
    console.log('Form submission started:', { isEditing, formData })
    
    try {
      // Create shipment data
      const shipmentData = {
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        origin_address: formData.origin_address,
        origin_city: formData.origin_city,
        origin_state: formData.origin_state,
        origin_country: formData.origin_country,
        origin_postal_code: formData.origin_postal_code,
        destination_address: formData.destination_address,
        destination_city: formData.destination_city,
        destination_state: formData.destination_state,
        destination_country: formData.destination_country,
        destination_postal_code: formData.destination_postal_code,
        weight: parseFloat(formData.weight),
        length: parseFloat(formData.length),
        width: parseFloat(formData.width),
        height: parseFloat(formData.height),
        service_type: formData.service_type,
        declared_value: parseFloat(formData.declared_value),
        currency: formData.currency,
        description: formData.description
      }
      
      // Try to save to backend database
      let result
      try {
        const url = isEditing 
          ? `http://localhost:5000/api/shipments/${shipment.id}`
          : 'http://localhost:5000/api/shipments'
        
        const response = await fetch(url, {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(shipmentData)
        })
        
        if (response.ok) {
          result = await response.json()
          console.log('Shipment saved successfully:', result)
        } else {
          const errorText = await response.text()
          console.error('Backend error:', response.status, errorText)
          throw new Error(`Server error: ${response.status} - ${errorText}`)
        }
      } catch (dbError) {
        console.error('Database save failed:', dbError)
        setErrors({ submit: `Failed to ${isEditing ? 'update' : 'create'} shipment: ${dbError.message}` })
        return
      }
      
      if (onShipmentCreated) {
        onShipmentCreated(result)
      }
      
      // Show success message
      alert(`Shipment ${isEditing ? 'updated' : 'created'} successfully! Tracking Number: ${result.shipment?.tracking_number || result.tracking_number || 'Generated'}`)
      
      // Reset form
      setFormData({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        origin_address: '',
        origin_city: '',
        origin_state: '',
        origin_country: 'US',
        origin_postal_code: '',
        destination_address: '',
        destination_city: '',
        destination_state: '',
        destination_country: 'US',
        destination_postal_code: '',
        weight: '',
        length: '',
        width: '',
        height: '',
        declared_value: '100',
        currency: 'USD',
        description: 'General goods',
        service_type: 'DHL Express'
      })
      setStep(1)
      
    } catch (error) {
      console.error('Error creating shipment:', error)
      setErrors({ submit: 'Failed to create shipment. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const renderFormStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="form-step">
            <h3>Customer Information</h3>
            <div className="form-group">
              <label>Customer Name *</label>
              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleInputChange}
                className={errors.customer_name ? 'error' : ''}
                placeholder="Enter customer name"
              />
              {errors.customer_name && <span className="error-message">{errors.customer_name}</span>}
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="customer_email"
                value={formData.customer_email}
                onChange={handleInputChange}
                className={errors.customer_email ? 'error' : ''}
                placeholder="customer@example.com"
              />
              {errors.customer_email && <span className="error-message">{errors.customer_email}</span>}
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="customer_phone"
                value={formData.customer_phone}
                onChange={handleInputChange}
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
        )
      case 2:
        return (
          <div className="form-step">
            <h3>Origin Address</h3>
            <div className="form-group">
              <label>Street Address *</label>
              <input
                type="text"
                name="origin_address"
                value={formData.origin_address}
                onChange={handleInputChange}
                className={errors.origin_address ? 'error' : ''}
                placeholder="123 Main Street"
              />
              {errors.origin_address && <span className="error-message">{errors.origin_address}</span>}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="origin_city"
                  value={formData.origin_city}
                  onChange={handleInputChange}
                  className={errors.origin_city ? 'error' : ''}
                  placeholder="Los Angeles"
                />
                {errors.origin_city && <span className="error-message">{errors.origin_city}</span>}
              </div>
              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  name="origin_state"
                  value={formData.origin_state}
                  onChange={handleInputChange}
                  placeholder="CA"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Country *</label>
                <select
                  name="origin_country"
                  value={formData.origin_country}
                  onChange={handleInputChange}
                  className={errors.origin_country ? 'error' : ''}
                >
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                </select>
                {errors.origin_country && <span className="error-message">{errors.origin_country}</span>}
              </div>
              <div className="form-group">
                <label>Postal Code *</label>
                <input
                  type="text"
                  name="origin_postal_code"
                  value={formData.origin_postal_code}
                  onChange={handleInputChange}
                  className={errors.origin_postal_code ? 'error' : ''}
                  placeholder="90210"
                />
                {errors.origin_postal_code && <span className="error-message">{errors.origin_postal_code}</span>}
              </div>
            </div>
          </div>
        )
      case 3:
        return (
          <div className="form-step">
            <h3>Destination Address</h3>
            <div className="form-group">
              <label>Street Address *</label>
              <input
                type="text"
                name="destination_address"
                value={formData.destination_address}
                onChange={handleInputChange}
                className={errors.destination_address ? 'error' : ''}
                placeholder="456 Oak Avenue"
              />
              {errors.destination_address && <span className="error-message">{errors.destination_address}</span>}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="destination_city"
                  value={formData.destination_city}
                  onChange={handleInputChange}
                  className={errors.destination_city ? 'error' : ''}
                  placeholder="New York"
                />
                {errors.destination_city && <span className="error-message">{errors.destination_city}</span>}
              </div>
              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  name="destination_state"
                  value={formData.destination_state}
                  onChange={handleInputChange}
                  placeholder="NY"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Country *</label>
                <select
                  name="destination_country"
                  value={formData.destination_country}
                  onChange={handleInputChange}
                  className={errors.destination_country ? 'error' : ''}
                >
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                </select>
                {errors.destination_country && <span className="error-message">{errors.destination_country}</span>}
              </div>
              <div className="form-group">
                <label>Postal Code *</label>
                <input
                  type="text"
                  name="destination_postal_code"
                  value={formData.destination_postal_code}
                  onChange={handleInputChange}
                  className={errors.destination_postal_code ? 'error' : ''}
                  placeholder="10001"
                />
                {errors.destination_postal_code && <span className="error-message">{errors.destination_postal_code}</span>}
              </div>
            </div>
          </div>
        )
      case 4:
        return (
          <div className="form-step">
            <h3>Package Details</h3>
            <div className="form-group">
              <label>Weight (lbs) *</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleInputChange}
                className={errors.weight ? 'error' : ''}
                placeholder="1.5"
                step="0.1"
                min="0.1"
              />
              {errors.weight && <span className="error-message">{errors.weight}</span>}
            </div>
            <div className="package-grid">
              <div className="form-group">
                <label>Length (cm) *</label>
                <input
                  type="number"
                  name="length"
                  value={formData.length}
                  onChange={handleInputChange}
                  className={errors.length ? 'error' : ''}
                  placeholder="30"
                  min="1"
                />
                {errors.length && <span className="error-message">{errors.length}</span>}
              </div>
              <div className="form-group">
                <label>Width (cm) *</label>
                <input
                  type="number"
                  name="width"
                  value={formData.width}
                  onChange={handleInputChange}
                  className={errors.width ? 'error' : ''}
                  placeholder="20"
                  min="1"
                />
                {errors.width && <span className="error-message">{errors.width}</span>}
              </div>
              <div className="form-group">
                <label>Height (cm) *</label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  className={errors.height ? 'error' : ''}
                  placeholder="10"
                  min="1"
                />
                {errors.height && <span className="error-message">{errors.height}</span>}
              </div>
              <div className="form-group">
                <label>Declared Value ($)</label>
                <input
                  type="number"
                  name="declared_value"
                  value={formData.declared_value}
                  onChange={handleInputChange}
                  placeholder="100"
                  min="1"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Service Type *</label>
              <div className="service-grid">
                {[
                  { value: 'DHL Express', label: 'DHL Express', desc: '1-2 business days', price: '$25-45' },
                  { value: 'DHL Standard', label: 'DHL Standard', desc: '3-5 business days', price: '$15-25' },
                  { value: 'FedEx Overnight', label: 'FedEx Overnight', desc: 'Next business day', price: '$30-50' },
                  { value: 'FedEx Ground', label: 'FedEx Ground', desc: '1-5 business days', price: '$10-20' },
                  { value: 'UPS Next Day', label: 'UPS Next Day', desc: 'Next business day', price: '$28-48' },
                  { value: 'UPS Ground', label: 'UPS Ground', desc: '1-5 business days', price: '$8-18' }
                ].map(service => (
                  <div
                    key={service.value}
                    className={`service-option ${formData.service_type === service.value ? 'selected' : ''}`}
                    onClick={() => setFormData(prev => ({ ...prev, service_type: service.value }))}
                  >
                    <h4>{service.label}</h4>
                    <p>{service.desc}</p>
                    <p><strong>{service.price}</strong></p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Currency</label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                >
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="CAD">CAD - Canadian Dollar</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Package Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the contents of the package"
                rows="3"
              />
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="shipment-form-container">
      <div className="shipment-form">
        <div className="form-header">
          <h2>{isEditing ? 'Edit Shipment' : 'Create New Shipment'}</h2>
          <div className="form-progress">
            <div 
              className="form-progress-bar" 
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>
          <div className="step-indicator">
            {[
              { num: 1, title: 'Customer' },
              { num: 2, title: 'Origin' },
              { num: 3, title: 'Destination' },
              { num: 4, title: 'Package' }
            ].map(stepInfo => (
              <div 
                key={stepInfo.num} 
                className={`step ${step >= stepInfo.num ? 'active' : ''} ${step === stepInfo.num ? 'current' : ''}`}
                title={stepInfo.title}
              >
                {stepInfo.num}
              </div>
            ))}
          </div>
        </div>
        
        <form onSubmit={handleSubmit}>
          {renderFormStep()}
          
          {errors.submit && (
            <div className="error-message submit-error">
              {errors.submit}
            </div>
          )}
          
          <div className="form-actions">
            {step > 1 && (
              <button 
                type="button" 
                onClick={handlePrevious}
                className="btn-secondary"
                disabled={loading}
              >
                Previous
              </button>
            )}
            
            {onCancel && (
              <button 
                type="button" 
                onClick={onCancel}
                className="btn-cancel"
                disabled={loading}
              >
                Cancel
              </button>
            )}
            
            {step < 4 ? (
              <button 
                type="button" 
                onClick={handleNext}
                className="btn-primary"
                disabled={loading}
              >
                Next
              </button>
            ) : (
              <button 
                type="submit" 
                className="btn-primary"
                disabled={loading}
              >
                {loading && (
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25"/>
                    <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                )}
                {loading 
                  ? (isEditing ? 'Updating Shipment...' : 'Creating Shipment...') 
                  : (isEditing ? 'Update Shipment' : 'Create Shipment')
                }
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

const ShipmentsList = () => {
  const { shipments, loading, error, refetch } = useShipments()
  const [showForm, setShowForm] = useState(false)
  const [realShipments, setRealShipments] = useState([])
  const [dataLoading, setDataLoading] = useState(false)
  const [editingShipment, setEditingShipment] = useState(null)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [selectedShipment, setSelectedShipment] = useState(null)
  
  // Fetch real shipments from backend
  const fetchRealShipments = async () => {
    setDataLoading(true)
    try {
      const response = await fetch('http://localhost:5000/api/shipments')
      if (response.ok) {
        const data = await response.json()
        setRealShipments(data.shipments || [])
      } else {
        console.warn('Backend not available, using mock data')
      }
    } catch (error) {
      console.warn('Failed to fetch real shipments:', error)
    } finally {
      setDataLoading(false)
    }
  }

  useEffect(() => {
    fetchRealShipments()
  }, [])

  const handleShipmentCreated = (newShipment) => {
    console.log('New shipment created:', newShipment)
    setShowForm(false)
    setEditingShipment(null)
    // Refresh the shipments list
    fetchRealShipments()
    if (refetch) {
      refetch()
    }
  }

  const handleEditShipment = (shipment) => {
    setEditingShipment(shipment)
    setShowForm(true)
  }

  const handleDeleteShipment = async (shipmentId) => {
    if (!confirm('Are you sure you want to delete this shipment?')) {
      return
    }

    try {
      const response = await fetch(`http://localhost:5000/api/shipments/${shipmentId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        console.log('Shipment deleted successfully')
        fetchRealShipments()
        if (refetch) refetch()
      } else {
        throw new Error('Failed to delete shipment')
      }
    } catch (error) {
      console.error('Error deleting shipment:', error)
      alert('Failed to delete shipment. Please try again.')
    }
  }

  const handleUpdateStatus = async (shipmentId, newStatus, message = '') => {
    try {
      const response = await fetch(`http://localhost:5000/api/shipments/${shipmentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: newStatus,
          message: message || `Status updated to ${newStatus}`,
          location: {
            city: 'System Update',
            country: 'Auto'
          }
        })
      })

      if (response.ok) {
        console.log('Status updated successfully')
        fetchRealShipments()
        if (refetch) refetch()
        setShowStatusModal(false)
        setSelectedShipment(null)
      } else {
        throw new Error('Failed to update status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Failed to update status. Please try again.')
    }
  }

  // Combine real shipments with hook shipments, prioritizing real data
  const allShipments = realShipments.length > 0 ? realShipments : shipments

  const [mockShipments] = useState([
    {
      id: 'SH001',
      trackingNumber: 'TN123456789',
      customer: 'Acme Corp',
      origin: 'Los Angeles, CA',
      destination: 'New York, NY',
      status: 'In Transit',
      weight: '15.5 lbs',
      service: 'Express',
      created: '2024-10-12',
      estimatedDelivery: '2024-10-15'
    },
    {
      id: 'SH002',
      trackingNumber: 'TN987654321',
      customer: 'Tech Solutions Inc.',
      origin: 'San Francisco, CA',
      destination: 'Chicago, IL',
      status: 'Out for Delivery',
      weight: '8.2 lbs',
      service: 'Standard',
      created: '2024-10-11',
      estimatedDelivery: '2024-10-14'
    },
    {
      id: 'SH003',
      trackingNumber: 'TN456789123',
      customer: 'Global Industries',
      origin: 'Miami, FL',
      destination: 'Boston, MA',
      status: 'Delivered',
      weight: '22.1 lbs',
      service: 'Express',
      created: '2024-10-10',
      estimatedDelivery: '2024-10-13'
    },
    {
      id: 'SH004',
      trackingNumber: 'TN789123456',
      customer: 'StartUp Co.',
      origin: 'Austin, TX',
      destination: 'Seattle, WA',
      status: 'Pending Pickup',
      weight: '5.8 lbs',
      service: 'Economy',
      created: '2024-10-13',
      estimatedDelivery: '2024-10-17'
    },
    {
      id: 'SH005',
      trackingNumber: 'TN321654987',
      customer: 'Enterprise Corp',
      origin: 'Denver, CO',
      destination: 'Atlanta, GA',
      status: 'In Transit',
      weight: '18.7 lbs',
      service: 'Express',
      created: '2024-10-12',
      estimatedDelivery: '2024-10-15'
    }
  ])

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showNewShipmentModal, setShowNewShipmentModal] = useState(false)

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'status-delivered'
      case 'In Transit': return 'status-in-transit'
      case 'Out for Delivery': return 'status-out-for-delivery'
      case 'Pending Pickup': return 'status-pending'
      default: return 'status-default'
    }
  }

  // Transform real shipments data to match UI expectations
  const transformShipmentData = (shipment) => ({
    id: shipment.id,
    trackingNumber: shipment.tracking_number || shipment.trackingNumber,
    customer: shipment.customer_name || shipment.customer,
    origin: `${shipment.origin_city || ''}, ${shipment.origin_state || ''}, ${shipment.origin_country || ''}`.replace(/^,\s*|,\s*$/g, ''),
    destination: `${shipment.destination_city || ''}, ${shipment.destination_state || ''}, ${shipment.destination_country || ''}`.replace(/^,\s*|,\s*$/g, ''),
    status: shipment.status || 'created',
    service: shipment.service_type || shipment.service || 'Standard',
    weight: shipment.weight ? `${shipment.weight} lbs` : 'N/A',
    created: shipment.created_at ? new Date(shipment.created_at).toLocaleDateString() : shipment.created || 'N/A',
    estimatedDelivery: shipment.estimated_delivery || shipment.estimatedDelivery || 'TBD',
    // Keep original data for editing
    ...shipment
  })

  // Use real shipments if available, otherwise fall back to mock data
  const realShipmentsTransformed = allShipments.map(transformShipmentData)
  const displayShipments = realShipmentsTransformed.length > 0 ? realShipmentsTransformed : mockShipments.map(transformShipmentData)
  
  const filteredShipments = displayShipments.filter(shipment => {
    const searchableText = [
      shipment.trackingNumber || '',
      shipment.customer || '',
      shipment.origin || '',
      shipment.destination || ''
    ].join(' ').toLowerCase()
    
    const matchesSearch = searchTerm === '' || searchableText.includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || shipment.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="shipments-list">
      <div className="shipments-header">
        <h2>Shipments Management</h2>
        <div className="shipments-actions">
          <button 
            className="btn-primary" 
            onClick={() => setShowForm(true)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            New Shipment
          </button>
          <button 
            className="btn-refresh" 
            onClick={() => {
              fetchRealShipments()
              if (refetch) refetch()
            }} 
            disabled={loading || dataLoading}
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

      {error && (
        <div className="error-banner">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>Error loading shipments: {error}</span>
          <button onClick={refetch} className="retry-button">Retry</button>
        </div>
      )}

      <div className="filters-section">
        <div className="search-container">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            placeholder="Search by tracking number, customer, or destination..."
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
          <option value="Pending Pickup">Pending Pickup</option>
          <option value="In Transit">In Transit</option>
          <option value="Out for Delivery">Out for Delivery</option>
          <option value="Delivered">Delivered</option>
        </select>

        <button className="filter-button">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"></polygon>
          </svg>
          More Filters
        </button>
      </div>

      <div className="table-container">
        <table className="shipments-table">
          <thead>
            <tr>
              <th>Tracking Number</th>
              <th>Customer</th>
              <th>Route</th>
              <th>Status</th>
              <th>Service</th>
              <th>Weight</th>
              <th>Created</th>
              <th>ETA</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredShipments.map((shipment) => (
              <tr key={shipment.id}>
                <td>
                  <div className="tracking-cell">
                    <span className="tracking-number">{shipment.trackingNumber}</span>
                    <span className="shipment-id">{shipment.id}</span>
                  </div>
                </td>
                <td>
                  <div className="customer-cell">
                    <span className="customer-name">{shipment.customer}</span>
                  </div>
                </td>
                <td>
                  <div className="route-cell">
                    <div className="route-from">{shipment.origin}</div>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12,5 19,12 12,19"></polyline>
                    </svg>
                    <div className="route-to">{shipment.destination}</div>
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${getStatusColor(shipment.status)}`}>
                    {shipment.status}
                  </span>
                </td>
                <td>{shipment.service}</td>
                <td>{shipment.weight}</td>
                <td>{shipment.created}</td>
                <td>{shipment.estimatedDelivery}</td>
                <td>
                  <div className="shipment-actions">
                    <button 
                      className="action-btn edit-btn"
                      onClick={() => handleEditShipment(shipment)}
                      title="Edit Shipment"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                    </button>
                    <button 
                      className="action-btn status-btn"
                      onClick={() => {
                        setSelectedShipment(shipment)
                        setShowStatusModal(true)
                      }}
                      title="Update Status"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="9,11 12,14 22,4"></polyline>
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                      </svg>
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={() => handleDeleteShipment(shipment.id)}
                      title="Delete Shipment"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3,6 5,6 21,6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2 2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <div className="results-info">
          Showing {allShipments.length} shipments
        </div>
      </div>

      {/* Shipment Form Modal */}
      {showForm && (
        <ShipmentForm
          shipment={editingShipment}
          onShipmentCreated={(newShipment) => {
            console.log('New shipment created:', newShipment)
            setShowForm(false)
            setEditingShipment(null)
            fetchRealShipments() // Refresh the list
          }}
          onCancel={() => {
            setShowForm(false)
            setEditingShipment(null)
          }}
        />
      )}

      {/* Status Update Modal */}
      {showStatusModal && selectedShipment && (
        <StatusUpdateModal
          shipment={selectedShipment}
          onClose={() => {
            setShowStatusModal(false)
            setSelectedShipment(null)
          }}
          onUpdate={(updatedShipment) => {
            console.log('Shipment status updated:', updatedShipment)
            setShowStatusModal(false)
            setSelectedShipment(null)
            fetchRealShipments() // Refresh the list
          }}
        />
      )}
    </div>
  )
}

// Status Update Modal Component
const StatusUpdateModal = ({ shipment, onClose, onUpdate }) => {
    const [newStatus, setNewStatus] = useState(shipment?.status || 'created')
    const [message, setMessage] = useState('')
    const [updating, setUpdating] = useState(false)

    const statusOptions = [
      { value: 'created', label: 'Created' },
      { value: 'processing', label: 'Processing' },
      { value: 'in_transit', label: 'In Transit' },
      { value: 'out_for_delivery', label: 'Out for Delivery' },
      { value: 'delivered', label: 'Delivered' },
      { value: 'exception', label: 'Exception' },
      { value: 'returned', label: 'Returned' }
    ]

    const handleSubmit = async (e) => {
      e.preventDefault()
      setUpdating(true)
      try {
        await onUpdate(shipment.id, newStatus, message)
        onClose()
      } catch (error) {
        console.error('Failed to update status:', error)
      } finally {
        setUpdating(false)
      }
    }

    if (!shipment) return null

    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h3>Update Shipment Status</h3>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="shipment-info">
                <p><strong>Tracking:</strong> {shipment.trackingNumber}</p>
                <p><strong>Customer:</strong> {shipment.customer}</p>
                <p><strong>Current Status:</strong> {shipment.status}</p>
              </div>
              
              <div className="form-group">
                <label>New Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  required
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Update Message (Optional)</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Add a note about this status update..."
                  rows="3"
                />
              </div>
            </div>
            
            <div className="modal-actions">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={updating}>
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
}

export default ShipmentsList
