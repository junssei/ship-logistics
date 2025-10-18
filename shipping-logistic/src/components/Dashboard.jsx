import { useState } from 'react'
import DashboardOverview from './DashboardOverview'
import ShipmentsList from './ShipmentsList'
import TrackingView from './TrackingView'
import AnalyticsView from './AnalyticsView'
import CustomersView from './CustomersView'
import SettingsView from './SettingsView'

const Dashboard = ({ activeView, onNavigate }) => {
  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardOverview onNavigate={onNavigate} />
      case 'shipments':
        return <ShipmentsList />
      case 'tracking':
        return <TrackingView />
      case 'analytics':
        return <AnalyticsView />
      case 'customers':
        return <CustomersView />
      case 'settings':
        return <SettingsView />
      default:
        return <DashboardOverview onNavigate={onNavigate} />
    }
  }

  return (
    <div className="dashboard">
      {renderView()}
    </div>
  )
}

export default Dashboard
