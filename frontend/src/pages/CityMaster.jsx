import React, { useState, useEffect } from 'react'
import { fetchCities, addCity } from '../api/cityApi'
import { useToast } from '../components/Toast'

const CityMaster = () => {
  const [cities, setCities] = useState([])
  const [newCity, setNewCity] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isAddLoading, setIsAddLoading] = useState(false)
  const { toasts, addToast, removeToast } = useToast()

  const loadCities = async () => {
    setIsLoading(true)
    try {
      const result = await fetchCities()
      if (result.success) {
        setCities(result.data)
      } else {
        addToast(result.error || 'Error loading cities', 'error')
      }
    } catch (err) {
      console.log(err)
      addToast('Error loading cities', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadCities()
  }, [])

  const handleAddCity = async (e) => {
    e.preventDefault()
    const trimmed = newCity.trim()
    if (!trimmed) {
      addToast('City name cannot be empty', 'error')
      return
    }

    setIsAddLoading(true)

    try {
      const result = await addCity(trimmed)
      if (result.success) {
        addToast('City added successfully', 'success')
        setNewCity('')
        await loadCities()
      } else if (result.status === 400) {
        addToast(result.error || 'City already exists', 'warning')
      } else {
        addToast(result.error || 'Error adding city', 'error')
      }
    } catch (err) {
      console.log(err)
      addToast('Error adding city', 'error')
    } finally {
      setIsAddLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">City Master Data</h1>
      </div>

      <form onSubmit={handleAddCity} className="flex flex-col md:flex-row gap-3 items-start md:items-center">
        <input
          value={newCity}
          onChange={(e) => setNewCity(e.target.value)}
          placeholder="Enter city name"
          className="px-4 py-2 rounded-lg border border-gray-700 bg-gray-900 text-white w-full md:w-96"
        />
        <button
          type="submit"
          className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold disabled:opacity-50"
          disabled={isAddLoading}
        >
          {isAddLoading ? 'Adding...' : 'Add City'}
        </button>
      </form>

      <div className="bg-white/10 border border-white/20 rounded-xl p-4">
        <h2 className="text-xl font-semibold text-white mb-3">Cities</h2>

        {isLoading ? (
          <p className="text-gray-300">Loading cities...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="text-gray-300">
                  <th className="py-2 px-3">ID</th>
                  <th className="py-2 px-3">Name</th>
                  <th className="py-2 px-3">State</th>
                  <th className="py-2 px-3">Created At</th>
                </tr>
              </thead>
              <tbody>
                {cities.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-3 px-3 text-gray-300">
                      No cities found
                    </td>
                  </tr>
                ) : (
                  cities.map((city) => (
                    <tr key={city.id} className="border-t border-white/10">
                      <td className="py-2 px-3 text-gray-100">{city.id}</td>
                      <td className="py-2 px-3 text-gray-100">{city.name}</td>
                      <td className="py-2 px-3 text-gray-100">{city.state}</td>
                      <td className="py-2 px-3 text-gray-100">{new Date(city.created_at).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="fixed bottom-28 right-6 z-50">
        {toasts.map((toast) => (
          <div key={toast.id} className={`mb-2 px-4 py-2 rounded shadow ${toast.type === 'success' ? 'bg-green-500 text-white' : toast.type === 'warning' ? 'bg-yellow-500 text-black' : 'bg-red-500 text-white'}`}>
            <span>{toast.message}</span>
            <button className="ml-3 underline" onClick={() => removeToast(toast.id)}>Dismiss</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CityMaster
