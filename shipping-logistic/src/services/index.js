// Central export for all services
export { api } from './api.js'
export { default as ShippingService } from './easypostService.js' // Now includes DHL
export { DHLService } from './easypostService.js'
export { default as MapboxService } from './mapboxService.js'

// Service factory for easy access
export const services = {
  shipping: () => import('./easypostService.js').then(m => m.default), // DHL or EasyPost
  dhl: () => import('./easypostService.js').then(m => m.DHLService),
  mapbox: () => import('./mapboxService.js').then(m => m.default),
  api: () => import('./api.js').then(m => m.api)
}

// Service status checker
export const checkServiceStatus = async () => {
  const status = {
    shipping: false,
    dhl: false,
    mapbox: false,
    api: false
  }

  try {
    // Check Shipping Service (DHL or EasyPost)
    const shippingService = await services.shipping()
    if (shippingService) {
      status.shipping = true
    }
  } catch (error) {
    console.warn('Shipping service not available:', error.message)
  }

  try {
    // Check DHL specifically
    const dhlService = await services.dhl()
    if (dhlService) {
      status.dhl = true
    }
  } catch (error) {
    console.warn('DHL service not available:', error.message)
  }

  try {
    // Check Mapbox
    const mapboxService = await services.mapbox()
    if (mapboxService) {
      status.mapbox = true
    }
  } catch (error) {
    console.warn('Mapbox service not available:', error.message)
  }

  try {
    // Check API
    const apiService = await services.api()
    if (apiService) {
      status.api = true
    }
  } catch (error) {
    console.warn('API service not available:', error.message)
  }

  return status
}
