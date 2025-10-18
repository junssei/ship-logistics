import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT || 10000

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// Database Service for Real Data Operations
class DatabaseService {
  // Shipments
  static async getAllShipments() {
    try {
      const response = await apiClient.get('/shipments')
      return response.data
    } catch (error) {
      console.error('Failed to fetch shipments:', error)
      throw error
    }
  }

  static async createShipment(shipmentData) {
    try {
      const response = await apiClient.post('/shipments', shipmentData)
      return response.data
    } catch (error) {
      console.error('Failed to create shipment:', error)
      throw error
    }
  }

  static async getShipmentById(id) {
    try {
      const response = await apiClient.get(`/shipments/${id}`)
      return response.data
    } catch (error) {
      console.error('Failed to fetch shipment:', error)
      throw error
    }
  }

  static async updateShipment(id, updateData) {
    try {
      const response = await apiClient.put(`/shipments/${id}`, updateData)
      return response.data
    } catch (error) {
      console.error('Failed to update shipment:', error)
      throw error
    }
  }

  static async deleteShipment(id) {
    try {
      const response = await apiClient.delete(`/shipments/${id}`)
      return response.data
    } catch (error) {
      console.error('Failed to delete shipment:', error)
      throw error
    }
  }

  // Tracking
  static async getTrackingInfo(trackingNumber) {
    try {
      const response = await apiClient.get(`/tracking/${trackingNumber}`)
      return response.data
    } catch (error) {
      console.error('Failed to fetch tracking info:', error)
      throw error
    }
  }

  // Analytics
  static async getDashboardStats() {
    try {
      const response = await apiClient.get('/analytics/dashboard')
      return response.data
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error)
      throw error
    }
  }

  // Geolocation
  static async geocodeAddress(address) {
    try {
      const response = await apiClient.post('/geocode', { address })
      return response.data
    } catch (error) {
      console.error('Failed to geocode address:', error)
      throw error
    }
  }

  // Get shipment route
  static async getShipmentRoute(id) {
    try {
      const response = await apiClient.get(`/shipments/${id}/route`)
      return response.data
    } catch (error) {
      console.error('Failed to fetch shipment route:', error)
      throw error
    }
  }

  // Health Check
  static async checkHealth() {
    try {
      const response = await apiClient.get('/health')
      return response.data
    } catch (error) {
      console.error('Backend health check failed:', error)
      throw error
    }
  }
}

export default apiClient
export { DatabaseService }
