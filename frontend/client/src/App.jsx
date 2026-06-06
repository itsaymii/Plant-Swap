import { useState, useEffect } from 'react'
import axios from 'axios'

function App() {
  const [status, setStatus] = useState('Connecting to Django...')
  const [plants, setPlants] = useState([])

  useEffect(() => {
    // Test connection
    axios.get('/api/health/')
      .then(res => setStatus(res.data.message))
      .catch(err => setStatus('Failed to connect!'))

    // Fetch plants
    axios.get('/api/plants/')
      .then(res => setPlants(res.data))
      .catch(err => console.error(err))
  }, [])

  return (
    <div className="min-h-screen bg-green-50 p-8 font-sans">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-green-800 mb-2">🌱 PlantSwap MVP</h1>
        <p className="text-gray-600 mb-6">Status: <span className="font-semibold">{status}</span></p>
        
        <h2 className="text-xl font-semibold text-green-700 mb-4">Available Plants</h2>
        {plants.length === 0 ? (
          <p className="text-gray-500">Wala pang naka-list na plants. Mag-add sa Django Admin!</p>
        ) : (
          <div className="grid gap-4">
            {plants.map(plant => (
              <div key={plant.id} className="border border-green-200 p-4 rounded hover:shadow-lg transition">
                <h3 className="font-bold text-lg text-green-900">{plant.name}</h3>
                <p className="text-gray-600 text-sm">{plant.description}</p>
                <p className="text-green-600 font-bold mt-2">₱{plant.price}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App