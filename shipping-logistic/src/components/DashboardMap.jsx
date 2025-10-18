import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import { DatabaseService } from '../services/api.js'
import 'mapbox-gl/dist/mapbox-gl.css'
import MapboxMap from './MapboxMap.jsx'

const DashboardMap = () => {
  const [shipmentLocations, setShipmentLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchShipmentLocations = async () => {
      setLoading(true)
      try {
        // Get all shipments
        const shipmentsData = await DatabaseService.getAllShipments()
        const shipments = shipmentsData.shipments || []
        
        // Get location data for each shipment
        const locationsPromises = shipments
          .filter(shipment => shipment.status !== 'delivered')
          .slice(0, 10) // Limit to 10 for performance
          .map(async (shipment) => {
            try {
              const routeData = await DatabaseService.getShipmentRoute(shipment.id)
              return {
                id: shipment.id,
                trackingNumber: shipment.trackingNumber,
                status: shipment.status,
                customer: shipment.customer,
                origin: routeData.origin,
                destination: routeData.destination,
                coordinates: routeData.destination // Show destination as current location
              }
            } catch (routeError) {
              console.warn(`Failed to get route for shipment ${shipment.id}:`, routeError)
              return null
            }
          })
        
        const locations = await Promise.all(locationsPromises)
        const validLocations = locations.filter(location => location !== null)
        
        setShipmentLocations(validLocations)
        setError(null)
      } catch (err) {
        console.error('Failed to fetch shipment locations:', err)
        setError('Failed to load shipment locations')
        
        // Fallback to mock data
        const mockLocations = [
          {
            coordinates: { latitude: 34.0522, longitude: -118.2437 },
            trackingNumber: 'DEMO001',
            status: 'In Transit',
            customer: 'Demo Customer',
            destination: 'Los Angeles, CA'
          },
          {
            coordinates: { latitude: 37.7749, longitude: -122.4194 },
            trackingNumber: 'DEMO002',
            status: 'Out for Delivery',
            customer: 'Sample Corp',
            destination: 'San Francisco, CA'
          }
        ]
        setShipmentLocations(mockLocations)
      } finally {
        setLoading(false)
      }
    }

    fetchShipmentLocations()
  }, [])

  return (
    <div className="dashboard-map">
      <div className="map-header">
        <h3>Active Shipments Map</h3>
        <div className="map-legend">
          <div className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: '#3b82f6' }}></span>
            <span>Origin Hubs</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: '#10b981' }}></span>
            <span>Distribution Centers</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: '#f59e0b' }}></span>
            <span>Delivery Terminals</span>
          </div>
        </div>
      </div>
      
      <MapboxMap
        markers={shipmentLocations}
        height="400px"
        showRoute={false}
      />
      
      <div className="map-stats">
        <div className="stat-item">
          <span className="stat-number">89</span>
          <span className="stat-label">Active Shipments</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">12</span>
          <span className="stat-label">Distribution Centers</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">156</span>
          <span className="stat-label">Deliveries Today</span>
        </div>
      </div>
    </div>
  )
}

export default DashboardMap
