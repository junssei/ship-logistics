import { useState, useEffect } from 'react'
import ShippingService from '../services/easypostService.js' // Now includes DHL

export const useShipments = () => {
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchShipments = async (params = {}) => {
    setLoading(true)
    setError(null)
    
    try {
      // Try to fetch from backend database first
      let response
      try {
        const backendResponse = await fetch('http://localhost:5000/api/shipments')
        if (backendResponse.ok) {
          const backendData = await backendResponse.json()
          response = backendData
        } else {
          throw new Error('Backend not available')
        }
      } catch (backendError) {
        console.warn('Backend not available, trying shipping service:', backendError)
        // Fallback to shipping service
        response = await ShippingService.getShipments(params)
      }
      
      const formattedShipments = response.shipments?.map(shipment => ({
        id: shipment.id,
        trackingNumber: shipment.tracking_code || shipment.trackingNumber || shipment.tracking_number,
        customer: shipment.customer || shipment.to_address?.name || shipment.receiver?.companyName || shipment.customer_name || 'Unknown Customer',
        origin: shipment.origin || `${shipment.from_address?.city || shipment.shipper?.cityName || shipment.origin_city}, ${shipment.from_address?.state || shipment.shipper?.countryCode || shipment.origin_country}`,
        destination: shipment.destination || `${shipment.to_address?.city || shipment.receiver?.cityName || shipment.destination_city}, ${shipment.to_address?.state || shipment.receiver?.countryCode || shipment.destination_country}`,
        status: formatStatus(shipment.status),
        weight: shipment.weight ? `${shipment.weight} kg` : (shipment.parcel?.weight ? `${shipment.parcel.weight} oz` : 'N/A'),
        service: shipment.service || shipment.selected_rate?.service || shipment.service_type || 'DHL Express',
        created: shipment.created_at ? new Date(shipment.created_at).toLocaleDateString() : new Date().toLocaleDateString(),
        estimatedDelivery: shipment.estimatedDelivery || shipment.selected_rate?.delivery_date || shipment.est_delivery_date || shipment.estimated_delivery || 'TBD'
      })) || []
      
      setShipments(formattedShipments)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching shipments:', err)
    } finally {
      setLoading(false)
    }
  }

  const createShipment = async (shipmentData) => {
    setLoading(true)
    setError(null)
    
    try {
      const newShipment = await ShippingService.createShipment(shipmentData)
      await fetchShipments() // Refresh the list
      return newShipment
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const formatStatus = (status) => {
    const statusMap = {
      'created': 'Pending Pickup',
      'in_transit': 'In Transit',
      'out_for_delivery': 'Out for Delivery',
      'delivered': 'Delivered',
      'exception': 'Exception',
      'failure': 'Failed'
    }
    return statusMap[status] || status
  }

  useEffect(() => {
    fetchShipments()
  }, [])

  return {
    shipments,
    loading,
    error,
    fetchShipments,
    createShipment,
    refetch: fetchShipments
  }
}
