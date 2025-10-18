import axios from 'axios'
import { config } from '../config/env.js'

// EasyPost API client
const easypostClient = axios.create({
  baseURL: config.easypost.baseUrl,
  timeout: 10000,
  headers: {
    'Authorization': `Bearer ${config.easypost.apiKey}`,
    'Content-Type': 'application/json'
  }
})

// EasyPost Service
export class EasyPostService {
  // Create a shipment
  static async createShipment(shipmentData) {
    try {
      const response = await easypostClient.post('/shipments', {
        shipment: {
          to_address: shipmentData.toAddress,
          from_address: shipmentData.fromAddress,
          parcel: shipmentData.parcel,
          options: shipmentData.options || {}
        }
      })
      return response.data
    } catch (error) {
      console.error('Error creating shipment:', error)
      throw new Error('Failed to create shipment')
    }
  }

  // Get shipping rates
  static async getRates(shipmentId) {
    try {
      const response = await easypostClient.get(`/shipments/${shipmentId}`)
      return response.data.rates
    } catch (error) {
      console.error('Error fetching rates:', error)
      throw new Error('Failed to fetch shipping rates')
    }
  }

  // Buy shipping label
  static async buyShipment(shipmentId, rateId) {
    try {
      const response = await easypostClient.post(`/shipments/${shipmentId}/buy`, {
        rate: { id: rateId }
      })
      return response.data
    } catch (error) {
      console.error('Error buying shipment:', error)
      throw new Error('Failed to purchase shipping label')
    }
  }

  // Track a package
  static async trackPackage(trackingCode, carrier = null) {
    try {
      const response = await easypostClient.post('/trackers', {
        tracker: {
          tracking_code: trackingCode,
          carrier: carrier
        }
      })
      return response.data
    } catch (error) {
      console.error('Error tracking package:', error)
      throw new Error('Failed to track package')
    }
  }

  // Get tracking information
  static async getTrackingInfo(trackerId) {
    try {
      const response = await easypostClient.get(`/trackers/${trackerId}`)
      return response.data
    } catch (error) {
      console.error('Error getting tracking info:', error)
      throw new Error('Failed to get tracking information')
    }
  }

  // List all shipments
  static async getShipments(params = {}) {
    try {
      const response = await easypostClient.get('/shipments', { params })
      return response.data
    } catch (error) {
      console.error('Error fetching shipments:', error)
      throw new Error('Failed to fetch shipments')
    }
  }

  // Validate address
  static async validateAddress(address) {
    try {
      const response = await easypostClient.post('/addresses', {
        address: address,
        verify: ['delivery']
      })
      return response.data
    } catch (error) {
      console.error('Error validating address:', error)
      throw new Error('Failed to validate address')
    }
  }

  // Get carriers
  static async getCarriers() {
    try {
      const response = await easypostClient.get('/carriers')
      return response.data
    } catch (error) {
      console.error('Error fetching carriers:', error)
      throw new Error('Failed to fetch carriers')
    }
  }

  // Create batch shipment
  static async createBatch(shipmentIds) {
    try {
      const response = await easypostClient.post('/batches', {
        batch: {
          shipments: shipmentIds.map(id => ({ id }))
        }
      })
      return response.data
    } catch (error) {
      console.error('Error creating batch:', error)
      throw new Error('Failed to create batch shipment')
    }
  }

  // Get shipment analytics
  static async getAnalytics(startDate, endDate) {
    try {
      const response = await easypostClient.get('/reports/shipment', {
        params: {
          start_date: startDate,
          end_date: endDate
        }
      })
      return response.data
    } catch (error) {
      console.error('Error fetching analytics:', error)
      throw new Error('Failed to fetch analytics data')
    }
  }
}

// Mock data for development/testing when API keys are not available
export class MockEasyPostService {
  static async createShipment(shipmentData) {
    await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API delay
    return {
      id: 'shp_' + Math.random().toString(36).substr(2, 9),
      tracking_code: 'TN' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      status: 'created',
      ...shipmentData
    }
  }

  static async trackPackage(trackingCode) {
    await new Promise(resolve => setTimeout(resolve, 800))
    return {
      id: 'trk_' + Math.random().toString(36).substr(2, 9),
      tracking_code: trackingCode,
      status: 'in_transit',
      tracking_details: [
        {
          status: 'pre_transit',
          datetime: '2024-10-12T09:15:00Z',
          message: 'Shipping label created',
          location: 'Los Angeles, CA'
        },
        {
          status: 'in_transit',
          datetime: '2024-10-13T14:30:00Z',
          message: 'Package in transit',
          location: 'Phoenix, AZ'
        }
      ]
    }
  }

  static async getShipments() {
    await new Promise(resolve => setTimeout(resolve, 600))
    return {
      shipments: [
        {
          id: 'shp_001',
          tracking_code: 'TN123456789',
          status: 'delivered',
          to_address: { city: 'New York', state: 'NY' },
          from_address: { city: 'Los Angeles', state: 'CA' }
        }
      ]
    }
  }
}

// DHL Service Integration (config already imported above)

// DHL API client with authentication
const dhlClient = axios.create({
  baseURL: config.dhl?.baseUrl || 'https://api-eu.dhl.com',
  timeout: 15000,
  headers: {
    'DHL-API-Key': config.dhl?.apiKey,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// Add request interceptor for DHL authentication
dhlClient.interceptors.request.use(
  (requestConfig) => {
    // Add basic auth if API secret is available
    if (config.dhl?.apiSecret) {
      const credentials = btoa(`${config.dhl.apiKey}:${config.dhl.apiSecret}`)
      requestConfig.headers.Authorization = `Basic ${credentials}`
    }
    return requestConfig
  },
  (error) => Promise.reject(error)
)

// DHL Service
export class DHLService {
  // Create a shipment
  static async createShipment(shipmentData) {
    try {
      const payload = {
        plannedShippingDateAndTime: shipmentData.plannedShippingDate || new Date().toISOString(),
        pickup: {
          isRequested: true,
          closeTime: '18:00',
          location: 'reception'
        },
        productCode: shipmentData.productCode || 'P', // DHL Express Worldwide
        accounts: [{
          typeCode: 'shipper',
          number: config.dhl?.accountNumber || '123456789'
        }],
        customerDetails: {
          shipperDetails: {
            postalAddress: {
              postalCode: shipmentData.shipper.postalCode,
              cityName: shipmentData.shipper.cityName,
              countryCode: shipmentData.shipper.countryCode,
              addressLine1: shipmentData.shipper.addressLine1
            },
            contactInformation: {
              phone: shipmentData.shipper.phone,
              companyName: shipmentData.shipper.companyName,
              fullName: shipmentData.shipper.fullName,
              email: shipmentData.shipper.email
            }
          },
          receiverDetails: {
            postalAddress: {
              postalCode: shipmentData.receiver.postalCode,
              cityName: shipmentData.receiver.cityName,
              countryCode: shipmentData.receiver.countryCode,
              addressLine1: shipmentData.receiver.addressLine1
            },
            contactInformation: {
              phone: shipmentData.receiver.phone,
              companyName: shipmentData.receiver.companyName,
              fullName: shipmentData.receiver.fullName,
              email: shipmentData.receiver.email
            }
          }
        },
        content: {
          packages: shipmentData.packages.map(pkg => ({
            weight: pkg.weight,
            dimensions: {
              length: pkg.dimensions.length,
              width: pkg.dimensions.width,
              height: pkg.dimensions.height
            }
          })),
          isCustomsDeclarable: shipmentData.isCustomsDeclarable || false,
          declaredValue: shipmentData.declaredValue || 100,
          declaredValueCurrency: shipmentData.currency || 'USD',
          description: shipmentData.description || 'General goods'
        }
      }

      const response = await dhlClient.post('/shipping/v1/shipments', payload)
      return this.formatShipmentResponse(response.data)
    } catch (error) {
      console.error('Error creating DHL shipment:', error.response?.data || error.message)
      throw new Error(`Failed to create shipment: ${error.response?.data?.message || error.message}`)
    }
  }

  // Track a package
  static async trackPackage(trackingNumber) {
    try {
      const response = await dhlClient.get(`/track/shipments?trackingNumber=${trackingNumber}`)
      return this.formatTrackingResponse(response.data)
    } catch (error) {
      console.error('Error tracking DHL package:', error.response?.data || error.message)
      throw new Error(`Failed to track package: ${error.response?.data?.message || error.message}`)
    }
  }

  // Get shipments list
  static async getShipments(params = {}) {
    try {
      // DHL doesn't have a direct "list shipments" endpoint like EasyPost
      // This would typically be handled by your backend database
      // For now, return mock data structure
      return {
        shipments: []
      }
    } catch (error) {
      console.error('Error fetching DHL shipments:', error)
      throw new Error('Failed to fetch shipments')
    }
  }

  // Format responses to match our interface
  static formatShipmentResponse(data) {
    return {
      id: data.shipmentTrackingNumber,
      trackingNumber: data.shipmentTrackingNumber,
      trackingUrl: `https://www.dhl.com/track?AWB=${data.shipmentTrackingNumber}`,
      status: 'created',
      carrier: 'DHL',
      service: 'DHL Express',
      created_at: new Date().toISOString()
    }
  }

  static formatTrackingResponse(data) {
    const shipment = data.shipments?.[0]
    if (!shipment) throw new Error('No tracking information found')

    return {
      id: shipment.id,
      tracking_code: shipment.id,
      status: 'in_transit',
      carrier: 'DHL',
      service: shipment.service || 'DHL Express',
      tracking_details: shipment.events?.map(event => ({
        datetime: `${event.date}T${event.time}:00Z`,
        status: 'in_transit',
        message: event.description,
        tracking_location: {
          city: event.location?.address?.cityName,
          country: event.location?.address?.countryCode
        }
      })) || []
    }
  }
}

// Export DHL service as primary, EasyPost as fallback
export default config.dhl?.apiKey && config.dhl.apiKey !== 'your_dhl_api_key_here'
  ? DHLService
  : (config.easypost.apiKey && config.easypost.apiKey !== 'EZTK_your_test_key_here' 
    ? EasyPostService 
    : MockEasyPostService)
