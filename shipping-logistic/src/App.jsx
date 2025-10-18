import { useState } from 'react'
import Dashboard from './components/Dashboard'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import PackageTracking from './components/PackageTracking'
import './App.css'
import './components/additional-styles.css'

function App() {
  const [activeView, setActiveView] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleNavigate = (view, options = {}) => {
    setActiveView(view)
    if (options.action === 'create' && view === 'shipments') {
      // Could add specific logic for create action
    }
  }

  return (
    <div className="app">
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />
      <div className="main-content">
        <Header 
          setSidebarOpen={setSidebarOpen}
          activeView={activeView}
        />
        <main className="content">
          {activeView === 'tracking' ? (
            <PackageTracking />
          ) : (
            <Dashboard activeView={activeView} onNavigate={handleNavigate} />
          )}
        </main>
      </div>
    </div>
  )
}

export default App
