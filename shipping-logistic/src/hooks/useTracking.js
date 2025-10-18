import { useState } from 'react'
import ShippingService from '../services/easypostService.js' // Now includes DHL

export const useTracking = () => {
  const [trackingData, setTrackingData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const trackPackage = async (trackingNumber, carrier = null) => {
    setLoading(true)
    setError(null)
    setTrackingData(null)
    
    try {
      const tracker = await ShippingService.trackPackage(trackingNumber, carrier)
      const formattedData = formatTrackingData(tracker)
      setTrackingData(formattedData)
      return formattedData
    } catch (err) {
      setError(err.message)
      console.error('Error tracking package:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const getTrackingInfo = async (trackerId) => {
    setLoading(true)
    setError(null)
    
    try {
      const tracker = await ShippingService.getTrackingInfo(trackerId)
      const formattedData = formatTrackingData(tracker)
      setTrackingData(formattedData)
      return formattedData
    } catch (err) {
      setError(err.message)
      console.error('Error getting tracking info:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const formatTrackingData = (tracker) => {
    if (!tracker) return null

    const formatStatus = (status) => {
      const statusMap = {
        'pre_transit': 'Label Created',
        'in_transit': 'In Transit',
        'out_for_delivery': 'Out for Delivery',
        'delivered': 'Delivered',
        'available_for_pickup': 'Available for Pickup',
        'exception': 'Exception',
        'failure': 'Failed',
        'cancelled': 'Cancelled',
        'error': 'Error'
      }
      return statusMap[status] || status
    }

    const timeline = tracker.tracking_details?.map(detail => ({
      date: new Date(detail.datetime).toLocaleDateString(),
      time: new Date(detail.datetime).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      status: formatStatus(detail.status),
      location: detail.tracking_location?.city && detail.tracking_location?.state 
        ? `${detail.tracking_location.city}, ${detail.tracking_location.state || detail.tracking_location.country}`
        : 'Unknown Location',
      description: detail.message || 'No additional information'
    })).reverse() || []

    return {
      trackingNumber: tracker.tracking_code,
      status: formatStatus(tracker.status),
      estimatedDelivery: tracker.est_delivery_date 
        ? new Date(tracker.est_delivery_date).toLocaleDateString()
        : 'TBD',
      currentLocation: timeline[0]?.location || 'Unknown',
      carrier: tracker.carrier || 'Unknown Carrier',
      shipment: {
        origin: 'Origin Location', // This would come from shipment data
        destination: 'Destination Location', // This would come from shipment data
        service: tracker.service || 'Standard',
        weight: 'N/A', // This would come from shipment data
        dimensions: 'N/A' // This would come from shipment data
      },
      timeline: timeline
    }
  }

  const clearTracking = () => {
    setTrackingData(null)
    setError(null)
  }

  return {
    trackingData,
    loading,
    error,
    trackPackage,
    getTrackingInfo,
    clearTracking
  }
}
