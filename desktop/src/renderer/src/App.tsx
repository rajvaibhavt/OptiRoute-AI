import { useState , useEffect,useRef } from 'react'

import './assets/main.css'

import DeliveryMap, {
  type MapLocation,
  type WarehouseMapPoint
} from './components/DeliveryMap'

type DeliveryLocation = {
  id: number
  name: string
  address: string
  city: string
  x: number
  y: number
  lat: number
  lng: number
}
type GeocodeResult = {

  placeId: number

  displayName: string

  city: string

  lat: number

  lng: number

}

type SavedRoute = Awaited<
  ReturnType<typeof window.api.getSavedRoutes>
>[number]

type RouteHistoryEntry = Awaited<
  ReturnType<typeof window.api.getRouteHistory>
>[number]

type Delivery = Awaited<
  ReturnType<typeof window.api.getDeliveries>
>[number]

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '—'
  }

  const totalMinutes = Math.round(seconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) {
    return `${minutes} min`
  }

  if (minutes === 0) {
    return `${hours} hr`
  }

  return `${hours} hr ${minutes} min`
}


function getWarehouseShortName(name: string): string {
  if (name === 'Map-selected Warehouse') {
    return 'Map-selected'
  }

  const parts = name
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

  return parts.slice(0, 2).join(', ') || name
}


function App(): React.JSX.Element {

  const [activePage, setActivePage] = useState('Dashboard')



  const [warehouse, setWarehouse] = useState<MapLocation | null>(null)

  const [isSelectingWarehouse, setIsSelectingWarehouse] = useState(false)

  const [selectedWarehousePoint, setSelectedWarehousePoint] =
    useState<WarehouseMapPoint | null>(null)

  const [locations, setLocations] = useState<DeliveryLocation[]>([])
const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([])
const [routeHistory, setRouteHistory] = useState<RouteHistoryEntry[]>([])
const [deliveries, setDeliveries] = useState<Delivery[]>([])
const [editingDelivery, setEditingDelivery] = useState<Delivery | null>(null)
const [isAddDeliveryOpen, setIsAddDeliveryOpen] = useState(false)
const [newDeliveryName, setNewDeliveryName] = useState('')
const [newDeliveryPhone, setNewDeliveryPhone] = useState('')
const [newDeliveryAddress, setNewDeliveryAddress] = useState('')
const [newDeliveryCity, setNewDeliveryCity] = useState('')
const [newDeliveryCoordinates, setNewDeliveryCoordinates] = useState<{
  lat: number
  lng: number
} | null>(null)
const [isSearchingDeliveryAddress, setIsSearchingDeliveryAddress] = useState(false)
const [deliveryAddressResults, setDeliveryAddressResults] = useState<GeocodeResult[]>([])
const [deliveryAddressError, setDeliveryAddressError] = useState('')
const [isLoadingDeliveries, setIsLoadingDeliveries] = useState(false)
const [deliveryLoadError, setDeliveryLoadError] = useState('')
const [deliverySearch, setDeliverySearch] = useState('')
const [deliveryStatusFilter, setDeliveryStatusFilter] = useState('All')
const [isDeliveryFilterOpen, setIsDeliveryFilterOpen] = useState(false)
const deliveryFilterRef = useRef<HTMLDivElement | null>(null)
const [isLoadingHistory, setIsLoadingHistory] = useState(false)
const [isSaveRouteModalOpen, setIsSaveRouteModalOpen] =
  useState(false)

const [routeName, setRouteName] = useState('')
const loadSavedRoutes = async (): Promise<void> => {
  try {
    const routes = await window.api.getSavedRoutes()
    setSavedRoutes(routes)
  } catch (error) {
    console.error('Failed to load saved routes:', error)
  }
}
const loadRouteHistory = async (): Promise<void> => {
  try {
    setIsLoadingHistory(true)

    const history = await window.api.getRouteHistory()

    setRouteHistory(history)
  } catch (error) {
    console.error('Failed to load route history:', error)
  } finally {
    setIsLoadingHistory(false)
  }
}

const loadDeliveries = async (): Promise<void> => {
  try {
    setIsLoadingDeliveries(true)
    setDeliveryLoadError('')

    const savedDeliveries = await window.api.getDeliveries()

    setDeliveries(savedDeliveries)
  } catch (error) {
    setDeliveryLoadError(
      error instanceof Error
        ? error.message
        : 'Failed to load deliveries.'
    )
  } finally {
    setIsLoadingDeliveries(false)
  }
}
const updateDeliveryRecord = async (delivery: Delivery): Promise<void> => {
  try {
    const updatedDeliveries = await window.api.updateDelivery(delivery)

    setDeliveries(updatedDeliveries)
    setEditingDelivery(null)

    window.alert('Delivery updated successfully!')
  } catch (error) {
    window.alert(
      error instanceof Error ? error.message : 'Failed to update delivery.'
    )
  }
}

const deleteDeliveryRecord = async (id: string): Promise<void> => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this delivery? This action cannot be undone.'
  )

  if (!confirmed) return

  try {
    const updatedDeliveries = await window.api.deleteDelivery(id)

    setDeliveries(updatedDeliveries)

    if (editingDelivery?.id === id) {
      setEditingDelivery(null)
    }

    window.alert('Delivery deleted successfully!')
  } catch (error) {
    window.alert(
      error instanceof Error ? error.message : 'Failed to delete delivery.'
    )
  }
}

useEffect(() => {
  function handleOutsideClick(event: PointerEvent): void {
    if (
      deliveryFilterRef.current &&
      !deliveryFilterRef.current.contains(event.target as Node)
    ) {
      setIsDeliveryFilterOpen(false)
    }
  }

  document.addEventListener('pointerdown', handleOutsideClick)

  return () => {
    document.removeEventListener('pointerdown', handleOutsideClick)
  }
}, [])

useEffect(() => {
  void loadSavedRoutes()
}, [])

useEffect(() => {
  void loadDeliveries()
}, [])

  const [warehouseQuery, setWarehouseQuery] = useState('')

  const [warehouseResults, setWarehouseResults] = useState<GeocodeResult[]>([])

  const [isSearchingWarehouse, setIsSearchingWarehouse] = useState(false)

  const [warehouseSearchError, setWarehouseSearchError] = useState('')



  const [deliveryQuery, setDeliveryQuery] = useState('')

  const [deliveryResults, setDeliveryResults] = useState<GeocodeResult[]>([])

  const [isSearchingDelivery, setIsSearchingDelivery] = useState(false)

  const [deliverySearchError, setDeliverySearchError] = useState('')



  const [optimizedRoute, setOptimizedRoute] = useState<string[]>([])

  const [optimizedDistance, setOptimizedDistance] = useState<number | null>(null)
  const [optimizedDuration, setOptimizedDuration] = useState<number | null>(null)
  const [originalDistance, setOriginalDistance] = useState<number | null>(null)
  const [optimizedGeometry, setOptimizedGeometry] = useState<[number, number][]>([])

  const [isOptimizing, setIsOptimizing] = useState(false)

  const [optimizerError, setOptimizerError] = useState('')



  function openRoutePlanner(): void {

    setActivePage('Route Planner')

  }



  function clearOptimizationResult(): void {

    setOptimizedRoute([])

    setOptimizedDistance(null)
    setOptimizedDuration(null)
    setOptimizedDuration(null)
    setOriginalDistance(null)
    setOptimizedGeometry([])

    setOptimizerError('')

  }



  async function searchWarehouse(): Promise<void> {

    if (!warehouseQuery.trim()) {

      setWarehouseSearchError('Enter a warehouse address first.')

      return

    }



    setIsSearchingWarehouse(true)

    setWarehouseSearchError('')

    setWarehouseResults([])



    try {

      const results = await window.api.geocodeAddress(warehouseQuery)

      setWarehouseResults(results)



      if (results.length === 0) {

        setWarehouseSearchError(

          'No matching addresses found. Try adding a city or postal code.'

        )

      }

    } catch (error) {

      setWarehouseSearchError(

        error instanceof Error ? error.message : 'Address search failed.'

      )

    } finally {

      setIsSearchingWarehouse(false)

    }

  }



  function selectWarehouse(result: GeocodeResult): void {

    const selectedWarehouse: MapLocation = {

      id: Date.now(),

      name: result.displayName,

      lat: result.lat,

      lng: result.lng

    }



    setWarehouse(selectedWarehouse)



    // OSRM and the C++ integration use geographic coordinates:

    // x = longitude, y = latitude.

    setLocations((previousLocations) =>

      previousLocations.map((location) => ({

        ...location,

        x: location.lng,

        y: location.lat

      }))

    )



    setWarehouseQuery(result.displayName)

    setWarehouseResults([])

    setWarehouseSearchError('')

    clearOptimizationResult()

  }



  function startWarehouseMapSelection(): void {

    setIsSelectingWarehouse(true)

    setSelectedWarehousePoint(null)

    setOptimizerError('')

  }



  function handleWarehouseMapClick(point: WarehouseMapPoint): void {

    setSelectedWarehousePoint(point)

  }



  function confirmWarehouseMapSelection(): void {

    if (!selectedWarehousePoint) {

      setOptimizerError('Click the map to select your warehouse first.')

      return

    }



    const selectedWarehouse: MapLocation = {

      id: Date.now(),

      name: 'Map-selected Warehouse',

      lat: selectedWarehousePoint.lat,

      lng: selectedWarehousePoint.lng

    }



    setWarehouse(selectedWarehouse)

    setLocations((previousLocations) =>

      previousLocations.map((location) => ({

        ...location,

        x: location.lng,

        y: location.lat

      }))

    )

    setWarehouseQuery(

      `Map-selected warehouse (${selectedWarehouse.lat.toFixed(6)}, ${selectedWarehouse.lng.toFixed(6)})`

    )

    setWarehouseResults([])

    setWarehouseSearchError('')

    setSelectedWarehousePoint(null)

    setIsSelectingWarehouse(false)

    clearOptimizationResult()

  }



  async function searchDeliveryAddress(): Promise<void> {

    if (!warehouse) {

      setDeliverySearchError('Select a warehouse before adding deliveries.')

      return

    }



    if (!deliveryQuery.trim()) {

      setDeliverySearchError('Enter a delivery address first.')

      return

    }



    setIsSearchingDelivery(true)

    setDeliverySearchError('')

    setDeliveryResults([])



    try {

      const results = await window.api.geocodeAddress(deliveryQuery)

      setDeliveryResults(results)



      if (results.length === 0) {

        setDeliverySearchError(

          'No matching addresses found. Try adding a city or postal code.'

        )

      }

    } catch (error) {

      setDeliverySearchError(

        error instanceof Error ? error.message : 'Address search failed.'

      )

    } finally {

      setIsSearchingDelivery(false)

    }

  }

async function searchNewDeliveryAddress() {
  const query = newDeliveryAddress.trim()

  if (!query) {
    setDeliveryAddressError('Please enter a delivery address.')
    return
  }

  setIsSearchingDeliveryAddress(true)
  setDeliveryAddressError('')
  setDeliveryAddressResults([])
  setNewDeliveryCoordinates(null)

  try {
    const results = await window.api.geocodeAddress(query)

    if (!results.length) {
      setDeliveryAddressError('No matching address found.')
      return
    }

    setDeliveryAddressResults(results)
  } catch (error) {
    console.error('Address search failed:', error)
    setDeliveryAddressError('Unable to search this address. Please try again.')
  } finally {
    setIsSearchingDeliveryAddress(false)
  }
}


async function createDeliveryRecord(): Promise<void> {
  const recipientName = newDeliveryName.trim()
  const phone = newDeliveryPhone.trim()
  const address = newDeliveryAddress.trim()
  const city = newDeliveryCity.trim()

  if (!recipientName || !phone || !address) {
    setDeliveryAddressError('Please fill in all required fields.')
    return
  }

  if (!newDeliveryCoordinates) {
    setDeliveryAddressError('Please search and select a delivery address first.')
    return
  }

  if (!city) {
    setDeliveryAddressError('The selected address does not have a city. Please choose another result.')
    return
  }

  const now = new Date().toISOString()

  const newDelivery: Delivery = {
    id: crypto.randomUUID(),
    recipientName,
    phone,
    address,
    city,
    lat: newDeliveryCoordinates.lat,
    lng: newDeliveryCoordinates.lng,
    status: 'Pending',
    createdAt: now,
    updatedAt: now
  }

  try {
    const updatedDeliveries = await window.api.addDelivery(newDelivery)

    setDeliveries(updatedDeliveries)
    setIsAddDeliveryOpen(false)

    setNewDeliveryName('')
    setNewDeliveryPhone('')
    setNewDeliveryAddress('')
    setNewDeliveryCity('')
    setNewDeliveryCoordinates(null)
    setDeliveryAddressResults([])
    setDeliveryAddressError('')
  } catch (error) {
    setDeliveryAddressError(
      error instanceof Error ? error.message : 'Failed to save delivery.'
    )
  }
}

  function addDelivery(result: GeocodeResult): void {

    if (!warehouse) {

      setDeliverySearchError('Select a warehouse first.')

      return

    }



    if (locations.length >= 15) {

      setOptimizerError(

        'The C++ optimizer currently supports a maximum of 15 delivery locations.'

      )

      return

    }



    const newLocation: DeliveryLocation = {

      id: Date.now(),

      name: `Delivery ${locations.length + 1}`,

      address: result.displayName,

      city: result.city,

      x: result.lng,

      y: result.lat,

      lat: result.lat,

      lng: result.lng

    }



    clearOptimizationResult()

    setLocations((previousLocations) => [...previousLocations, newLocation])

    setDeliveryQuery('')

    setDeliveryResults([])

    setDeliverySearchError('')

  }



  function resetRouteLocations(): void {

    setWarehouse(null)

    setIsSelectingWarehouse(false)

    setSelectedWarehousePoint(null)

    setLocations([])

    setWarehouseQuery('')

    setWarehouseResults([])

    setWarehouseSearchError('')

    setDeliveryQuery('')

    setDeliveryResults([])

    setDeliverySearchError('')

    clearOptimizationResult()

  }



  function removeLocation(id: number): void {

    clearOptimizationResult()

    setLocations((previousLocations) =>

      previousLocations.filter((location) => location.id !== id)

    )

  }



  async function optimizeRoute(): Promise<void> {

    if (!warehouse) {

      setOptimizerError('Please select a warehouse address first.')

      return

    }



    if (locations.length === 0) {

      setOptimizerError('Please add at least one delivery location.')

      return

    }



    setIsOptimizing(true)

    setOptimizerError('')

    setOptimizedRoute([])

    setOptimizedDistance(null)

    setOptimizedGeometry([])



    try {

      const result = await window.api.optimizeRoute({
        warehouse: {
          name: 'Warehouse',
          x: warehouse.lng,
          y: warehouse.lat
        },
        locations: locations.map(({ name, x, y }) => ({
          name,
          x,
          y
        }))
      })



      setOptimizedRoute(result.route)



      // The backend returns meters; the UI displays kilometers.

      setOptimizedDistance(result.distance / 1000)
      setOptimizedDuration(result.duration)
       setOriginalDistance(result.originalDistance / 1000)
      setOptimizedGeometry(result.geometry)
         void loadRouteHistory()
    } catch (error) {

      setOptimizerError(

        error instanceof Error ? error.message : 'Failed to optimize route.'

      )

    } finally {

      setIsOptimizing(false)

    }

  }

async function saveCurrentRoute(): Promise<void> {
  if (!warehouse || optimizedDistance === null) {
    setOptimizerError('Please optimize a route before saving.')
    return
  }

  const name = routeName.trim()

if (!name) {
  return
}
  const newRoute: SavedRoute = {
    id: crypto.randomUUID(),
    name,
    savedAt: new Date().toISOString(),
    warehouse: {
  id: warehouse.id,
  name: warehouse.name,
  address: warehouse.name,
  city: '',
  x: warehouse.lng,
  y: warehouse.lat,
  lat: warehouse.lat,
  lng: warehouse.lng
},
locations,
    
    optimizedRoute,
    optimizedDistance,
    optimizedDuration,
    originalDistance,
    optimizedGeometry
  }

  try {
    const updatedRoutes = await window.api.saveRoute(newRoute)

    setSavedRoutes(updatedRoutes)
     setIsSaveRouteModalOpen(false)
setRouteName('')
    window.alert('Route saved successfully!')
  } catch (error) {
    console.error('Failed to save route:', error)

    setOptimizerError(
      error instanceof Error
        ? error.message
        : 'Failed to save route.'
    )
  }
}

function loadSavedRoute(route: SavedRoute): void {
  setWarehouse(route.warehouse)
  setWarehouseQuery(route.warehouse.name)

  setLocations(route.locations)

  setOptimizedRoute(route.optimizedRoute)
  setOptimizedDistance(route.optimizedDistance)
  setOptimizedDuration(route.optimizedDuration)
  setOriginalDistance(route.originalDistance)
  setOptimizedGeometry(route.optimizedGeometry)

  setIsSelectingWarehouse(false)
  setSelectedWarehousePoint(null)

  setOptimizerError('')
  setActivePage('Route Planner')
}
 
function loadHistoryRoute(entry: RouteHistoryEntry): void {
  setWarehouse({
    id: Date.now(),
    name: entry.warehouse.name,
    lat: entry.warehouse.y,
    lng: entry.warehouse.x
  })

  setWarehouseQuery(entry.warehouse.name)

  setLocations(
    entry.locations.map((location, index) => ({
      id: Date.now() + index + 1,
      name: location.name,
      address: location.name,
      city: '',
      x: location.x,
      y: location.y,
      lat: location.y,
      lng: location.x
    }))
  )

  setOptimizedRoute(entry.optimizedRoute)
  setOptimizedDistance(entry.optimizedDistance / 1000)
  setOptimizedDuration(entry.optimizedDuration)
  setOriginalDistance(entry.originalDistance / 1000)
  setOptimizedGeometry(entry.optimizedGeometry)

  setIsSelectingWarehouse(false)
  setSelectedWarehousePoint(null)
  setOptimizerError('')
  setActivePage('Route Planner')
}

async function deleteRouteHistoryEntry(id: string): Promise<void> {
  try {
    const updatedHistory = await window.api.deleteRouteHistory(id)
    setRouteHistory(updatedHistory)
  } catch (error) {
    console.error('Failed to delete route history:', error)
  }
}
async function deleteSavedRoute(routeId: string): Promise<void> {
  try {
    const updatedRoutes = await window.api.deleteSavedRoute(routeId)
    setSavedRoutes(updatedRoutes)
  } catch (error) {
    console.error('Failed to delete saved route:', error)
    setOptimizerError(
      error instanceof Error
        ? error.message
        : 'Failed to delete saved route.'
    )
  }
}


  const mapLocations: MapLocation[] = locations.map(

    ({ id, name, lat, lng }) => ({

      id,

      name,

      lat,

      lng

    })

  )



  const mapRouteNames =

    optimizedRoute.length > 0 && warehouse

      ? [

          'Warehouse',

          ...optimizedRoute.filter((name) => name !== 'Warehouse'),

          'Warehouse'

        ]

      : optimizedRoute

      const filteredDeliveries = deliveries.filter((delivery) => {
  const searchTerm = deliverySearch.toLowerCase().trim()

  const matchesSearch =
    delivery.recipientName.toLowerCase().includes(searchTerm) ||
    delivery.phone.includes(searchTerm) ||
    delivery.address.toLowerCase().includes(searchTerm) ||
    delivery.city.toLowerCase().includes(searchTerm)

  const matchesStatus =
    deliveryStatusFilter === 'All' ||
    delivery.status === deliveryStatusFilter

  return matchesSearch && matchesStatus
})

const pendingDeliveries = deliveries.filter(
  (delivery) => delivery.status === 'Pending'
).length

const inProgressDeliveries = deliveries.filter(
  (delivery) => delivery.status === 'In Progress'
).length

const completedDeliveries = deliveries.filter(
  (delivery) => delivery.status === 'Completed'
).length

const distanceSaved =
  originalDistance !== null && optimizedDistance !== null
    ? originalDistance - optimizedDistance
    : null

  return (

    <div className="app">

      <aside className="sidebar">

        <div className="logo">

          <span className="logo-icon">O</span>

          <span>OptiRoute</span>

        </div>



        <nav className="navigation">

          {['Dashboard', 'Route Planner', 'Deliveries', 'Locations', 'Saved Routes', 'Route History'].map(

            (page) => (

              <button

                key={page}

                className={`nav-item ${activePage === page ? 'active' : ''}`}

                onClick={() => {
  setActivePage(page)
  if (page === 'Route History') {
    void loadRouteHistory()
  }
}}

              >

                {page}

              </button>

            )

          )}

        </nav>



        <div className="sidebar-bottom">

          <span>OptiRoute AI</span>

          <small>Route Intelligence</small>

        </div>

      </aside>



      <main className="main-content">

        {activePage === 'Dashboard' ? (

          <>

            <header className="topbar">

              <div>

                <p className="eyebrow">DELIVERY MANAGEMENT</p>

                <h1>Dashboard</h1>

              </div>



              <div className="status">

                <span className="status-dot" />

                Engine ready

              </div>

            </header>



            <section className="welcome">

              <div>

                <p className="eyebrow">SMART ROUTE OPTIMIZATION</p>

                <h2>Plan smarter. Deliver faster.</h2>

                <p>

                  Optimize your delivery routes with intelligent route

                  planning.

                </p>

              </div>



              <button className="primary-button" onClick={openRoutePlanner}>

                + New Route

              </button>

            </section>



            <section className="stats-grid">

              <div className="stat-card">

                <p>Total Deliveries</p>

                <h3>{locations.length}</h3>

                <span>

                  {locations.length === 0

                    ? 'No deliveries added'

                    : 'Locations added'}

                </span>

              </div>



              <div className="stat-card">

                <p>Routes Planned</p>

                <h3>{optimizedDistance !== null ? 1 : 0}</h3>

                <span>

                  {optimizedDistance !== null

                    ? 'Route optimized'

                    : 'Start planning today'}

                </span>

              </div>



              <div className="stat-card">
  <p>Distance Saved</p>

  <h3>
    {distanceSaved !== null
      ? `${distanceSaved > 0 ? '+' : ''}${distanceSaved.toFixed(2)} km`
      : '—'}
  </h3>

  <span>
    {distanceSaved !== null
      ? distanceSaved > 0
        ? 'Less distance than original route'
        : distanceSaved === 0
          ? 'Same distance as original route'
          : 'Optimized route is longer than original'
      : 'Optimize a route to calculate savings'}
  </span>
</div>

            </section>



            <section className="route-section">

              <div className="section-heading">

                <div>

                  <h2>Route Overview</h2>

                  <p>Your optimized delivery route will appear here.</p>

                </div>

              </div>



              {optimizedDistance === null ? (

                <div className="empty-state">

                  <div className="empty-icon">⌖</div>

                  <h3>No route planned yet</h3>

                  <p>

                    Add delivery locations and let OptiRoute calculate the most

                    efficient route.

                  </p>

                  <button

                    className="secondary-button"

                    onClick={openRoutePlanner}

                  >

                    Create your first route

                  </button>

                </div>

              ) : (

                <div className="optimized-result">

                  <h3>Optimized Route</h3>

                  <p className="optimized-distance">

                    Total road distance: {optimizedDistance.toFixed(2)} km

                  </p>

        
<div className="route-summary-grid">
  <div className="route-summary-card">
    <span>Estimated driving time</span>
    <strong>
      {optimizedDuration !== null
        ? formatDuration(optimizedDuration)
        : '—'}
    </strong>
    <small>OSRM road estimate</small>
  </div>

  <div className="route-summary-card">
    <span>Delivery stops</span>
    <strong>{locations.length}</strong>
    <small>Locations in this route</small>
  </div>

  <div className="route-summary-card">
    <span>Starting warehouse</span>
    
<strong title={warehouse?.name || undefined}>
  {warehouse
    ? getWarehouseShortName(warehouse.name)
    : 'Not selected'}
</strong>

    <small>Route starts and ends here</small>
  </div>
</div>


                  <div className="route-sequence">

                    {optimizedRoute.map((location, index) => (

                      <div

                        className="route-step"

                        key={`${location}-${index}`}

                      >

                        <span className="location-number">{index + 1}</span>

                        <span>

                          {location === 'Warehouse'

                            ? 'Warehouse'

                            : `${location} — ${

                                locations.find((item) => item.name === location)?.city ||

                                'City unavailable'

                              }`}

                        </span>

                      </div>

                    ))}

                  </div>



                  <button

                    className="secondary-button"

                    onClick={openRoutePlanner}

                  >

                    View Route Planner

                  </button>

                </div>

              )}

            </section>

          </>

        ) : activePage === 'Route Planner' ? (

          <>

            <header className="topbar">

              <div>

                <p className="eyebrow">ROUTE MANAGEMENT</p>

                <h1>Route Planner</h1>

              </div>



              <div className="status">

                <span className="status-dot" />

                {locations.length} deliveries

              </div>

            </header>



            <section className="route-section">

              <div className="section-heading">

                <div>

                  <h2>Set your warehouse</h2>

                  <p>Search for the starting address of your delivery route.</p>

                </div>

              </div>



              <form

                className="location-form"

                onSubmit={(event) => {

                  event.preventDefault()

                  void searchWarehouse()

                }}

              >

                <label>

                  Warehouse address

                  <input

                    type="text"

                    placeholder="Enter warehouse address, city or postal code"

                    value={warehouseQuery}

                    onChange={(event) => setWarehouseQuery(event.target.value)}

                    required

                  />

                </label>



                <button

                  className="primary-button"

                  type="submit"

                  disabled={isSearchingWarehouse}

                >

                  {isSearchingWarehouse ? 'Searching...' : 'Find Warehouse'}

                </button>

              </form>



              {warehouseSearchError && (

                <p className="optimizer-error">{warehouseSearchError}</p>

              )}



              {warehouseResults.length > 0 && (

                <div className="location-list">

                  {warehouseResults.map((result) => (

                    <div className="location-item" key={result.placeId}>

                      <div className="location-details">

                        <h3>{result.displayName}</h3>

                        <p>

                          {result.lat.toFixed(6)}, {result.lng.toFixed(6)}

                        </p>

                      </div>



                      <button

                        className="secondary-button"

                        onClick={() => selectWarehouse(result)}

                      >

                        Select Warehouse

                      </button>

                    </div>

                  ))}

                </div>

              )}



              {warehouse && (

                <div className="map-instructions">

                  <strong>Warehouse selected</strong>

                  <p>{warehouse.name}</p>

                </div>

              )}

            </section>



            <section className="route-section">

              <div className="section-heading">

                <div>

                  <h2>Add delivery addresses</h2>

                  <p>

                    Search for each delivery address and select the matching

                    result. You can add up to 15 delivery locations.

                  </p>

                </div>

              </div>



              <form

                className="location-form"

                onSubmit={(event) => {

                  event.preventDefault()

                  void searchDeliveryAddress()

                }}

              >

                <label>

                  Delivery address

                  <input

                    type="text"

                    placeholder="Enter delivery address, city or postal code"

                    value={deliveryQuery}

                    onChange={(event) => setDeliveryQuery(event.target.value)}

                    required

                    disabled={!warehouse}

                  />

                </label>



                <button

                  className="primary-button"

                  type="submit"

                  disabled={!warehouse || isSearchingDelivery}

                >

                  {isSearchingDelivery ? 'Searching...' : 'Find Address'}

                </button>

              </form>



              {deliverySearchError && (

                <p className="optimizer-error">{deliverySearchError}</p>

              )}



              {deliveryResults.length > 0 && (

                <div className="location-list">

                  {deliveryResults.map((result) => (

                    <div className="location-item" key={result.placeId}>

                      <div className="location-details">

                        <h3>{result.displayName}</h3>

                        <p>

                          {result.lat.toFixed(6)}, {result.lng.toFixed(6)}

                        </p>

                      </div>



                      <button

                        className="secondary-button"

                        onClick={() => addDelivery(result)}

                        disabled={locations.length >= 15}

                      >

                        Add Delivery

                      </button>

                    </div>

                  ))}

                </div>

              )}

            </section>



            <section className="route-section">

              <div className="section-heading">

                <div>

                  <h2>Route Map</h2>

                  <p>

                    Your warehouse and selected delivery addresses appear on

                    the map.

                  </p>

                </div>

              </div>



              <div className="map-actions">

                {!isSelectingWarehouse ? (

                  <button

                    className="secondary-button"

                    onClick={startWarehouseMapSelection}

                  >

                    Choose Warehouse on Map

                  </button>

                ) : (

                  <>

                    <p className="map-instructions">

                      Click the exact farm entrance or loading point on the map.

                    </p>

                    <button

                      className="primary-button"

                      onClick={confirmWarehouseMapSelection}

                      disabled={!selectedWarehousePoint}

                    >

                      Confirm Warehouse

                    </button>

                   

 
                    <button

                      className="secondary-button"

                      onClick={() => {

                        setIsSelectingWarehouse(false)

                        setSelectedWarehousePoint(null)

                      }}

                    >

                      Cancel

                    </button>

                  </>

                )}

              </div>



              <DeliveryMap

                warehouse={warehouse}

                locations={mapLocations}

                routeNames={mapRouteNames}

                geometry={optimizedGeometry}

                selectingWarehouse={isSelectingWarehouse}

                selectedWarehousePoint={selectedWarehousePoint}

                onWarehouseMapClick={handleWarehouseMapClick}

              />



              <div className="map-actions">

                <button

                  className="secondary-button"

                  onClick={resetRouteLocations}

                  disabled={!warehouse && locations.length === 0}

                >

                  Reset Route Locations

                </button>

              </div>

            </section>



            <section className="route-section">

              <div className="section-heading">

                <div>

                  <h2>Delivery Locations</h2>

                  <p>

                    {locations.length} location

                    {locations.length !== 1 ? 's' : ''} added

                  </p>

                </div>

              </div>



              {locations.length === 0 ? (

                <div className="empty-state">

                  <h3>No deliveries added</h3>

                  <p>

                    Search for a delivery address above and select Add

                    Delivery.

                  </p>

                </div>

              ) : (

                <div className="location-list">

                  {locations.map((location, index) => (

                    <div className="location-item" key={location.id}>

                      <div className="location-number">{index + 1}</div>



                      <div className="location-details">

                        <h3>{location.name}</h3>

                        <p>{location.address}</p>

                        <p>

                          Coordinates: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}

                        </p>

                      </div>



                      <button

                        className="remove-location-button"

                        onClick={() => removeLocation(location.id)}

                      >

                        Remove

                      </button>

                    </div>

                  ))}

                </div>

              )}

            </section>



            <section className="route-section">

              <div className="section-heading">

                <div>

                  <h2>Route Optimization</h2>

                  <p>

                    Calculate the delivery order using your C++ optimization

                    engine.

                  </p>

                </div>

              </div>



              <button

                className="primary-button"

                onClick={() => void optimizeRoute()}

                disabled={!warehouse || locations.length === 0 || isOptimizing}

              >

                {isOptimizing ? 'Optimizing route...' : 'Optimize Route'}

              </button>

                 {optimizedDistance !== null && (
  <button
    className="secondary-button"
    onClick={() => {
  setRouteName('')
  setIsSaveRouteModalOpen(true)
}}
  >
    Save Route
  </button>
)}

              {optimizerError && (

                <p className="optimizer-error">{optimizerError}</p>

              )}



              {optimizedDistance !== null && (

                <div className="optimized-result">

                  <h3>Optimized Route</h3>

                  <p className="optimized-distance">

                    Total road distance: {optimizedDistance.toFixed(2)} km

                  </p>



                  <div className="route-sequence">

                    {optimizedRoute.map((location, index) => (

                      <div

                        className="route-step"

                        key={`${location}-${index}`}

                      >

                        <span className="location-number">{index + 1}</span>

                        <span>

                          {location === 'Warehouse'

                            ? 'Warehouse'

                            : `${location} — ${

                                locations.find((item) => item.name === location)?.city ||

                                'City unavailable'

                              }`}

                        </span>

                      </div>

                    ))}

                  </div>

                </div>

              )}

            </section>

          </>
) : activePage === 'Route History' ? (
  <>
    <header className="topbar">
      <div>
        <p className="eyebrow">ROUTE MANAGEMENT</p>
        <h1>Route History</h1>
        <p>View your previously optimized delivery routes.</p>
      </div>
    </header>

    <section className="route-section history-page">
      <h2>Optimization History</h2>
      <p>{routeHistory.length} routes recorded</p>

      {isLoadingHistory ? (
        <p>Loading route history...</p>
      ) : routeHistory.length === 0 ? (
        <div className="empty-state">
          <h3>No route history yet</h3>
          <p>Optimize a route to see it here.</p>
        </div>
      ) : (
        <div className="history-list">
          {routeHistory.map((entry) => (
            <div className="history-card" key={entry.id}>
              <div className="history-card-details">
                <h3>{entry.warehouse.name}</h3>
                <p>
                  {new Date(entry.optimizedAt).toLocaleString()}
                </p>
                <p>Stops: {entry.locations.length}</p>
                <p>
                  Distance: {(entry.optimizedDistance / 1000).toFixed(2)} km
                </p>
                <p>
                  Duration: {formatDuration(entry.optimizedDuration)}
                </p>
              </div>
              <div className="history-card-actions">
              <button
                className="primary-button"
                onClick={() => loadHistoryRoute(entry)}
              >
                Load Route
              </button>

              <button
                className="history-delete-button"
                onClick={() => {
                  if (window.confirm('Delete this history record?')) {
                    void deleteRouteHistoryEntry(entry.id)
                  }
                }}
              >
                Delete
              </button>
            </div>
            </div>
          ))}
        </div>
      )}
    </section>
  </>

       
) : activePage === 'Saved Routes' ? (
  <>
    <header className="topbar">
      <div>
        <p className="eyebrow">ROUTE MANAGEMENT</p>
        <h1>Saved Routes</h1>
        <p>View and manage your previously saved routes.</p>
      </div>
    </header>

    <section className="route-section">
      <div className="section-heading">
        <div>
          <h2>Your saved routes</h2>
          <p>{savedRoutes.length} routes saved</p>
        </div>
      </div>

      {savedRoutes.length === 0 ? (
        <div className="empty-state">
          <h3>No saved routes yet</h3>
          <p>
            Optimize and save a route to see it here.
          </p>

          <button
            className="primary-button"
            onClick={openRoutePlanner}
          >
            Create a route
          </button>
        </div>
      ) : (
        <div className="location-list">
          {savedRoutes.map((route) => (

<div className="location-item" key={route.id}>
  <div className="location-details">
    <h3>{route.name}</h3>

    <p>
      Saved on:{' '}
      {new Date(route.savedAt).toLocaleDateString()}
    </p>

    <p>
      Delivery stops: {route.locations.length}
    </p>

    <p>
      Distance:{' '}
      {route.optimizedDistance !== null
        ? `${route.optimizedDistance.toFixed(2)} km`
        : 'Not available'}
    </p>

    <button
      className="primary-button"
      onClick={() => loadSavedRoute(route)}
    >
      Load Route
    </button>

<button
  className="secondary-button"
  onClick={() => {
    const confirmed = window.confirm(
      `Delete "${route.name}"?`
    )

    if (confirmed) {
      void deleteSavedRoute(route.id)
    }
  }}
>
  Delete
</button>

  </div>
</div>

            
          ))}
        </div>
      )}
    </section>
  </>
) : activePage === 'Deliveries' ? (
  <>
    <header className="topbar">
      <div>
        <p className="eyebrow">DELIVERY MANAGEMENT</p>
        <h1>Deliveries</h1>
        <p>Manage and track all your delivery records.</p>
      </div>
    </header>

    <section className="stats-grid deliveries-stats-grid">
      <div className="stat-card">
        <p>Total Deliveries</p>
        <h3>{deliveries.length}</h3>
      </div>

      <div className="stat-card">
        <p>Pending</p>
        <h3>{pendingDeliveries}</h3>
      </div>

      <div className="stat-card">
        <p>In Progress</p>
        <h3>{inProgressDeliveries}</h3>
      </div>

      <div className="stat-card">
        <p>Completed</p>
        <h3>{completedDeliveries}</h3>
      </div>
    </section>

    <section className="route-section">
      <div className="section-heading">
        <div>
          <h2>All Deliveries</h2>
          <p>Search and filter your delivery records.</p>
        </div>
         <button
  className="primary-button"
  onClick={() => {
    setIsAddDeliveryOpen(true)
  }}
>
  + Add Delivery
</button>

      </div>


{editingDelivery && (
  <div className="delivery-edit-form">
    <div className="delivery-edit-header">
      <div>
        <h2>Edit Delivery</h2>
        <p>Update recipient information</p>
      </div>
    </div>

    <div className="delivery-edit-fields">
      <label>
        Recipient Name
        <input
          type="text"
          value={editingDelivery.recipientName}
          onChange={(event) =>
            setEditingDelivery({
              ...editingDelivery,
              recipientName: event.target.value
            })
          }
        />
      </label>

      <label>
        Phone Number
        <input
          type="tel"
          value={editingDelivery.phone}
          onChange={(event) =>
            setEditingDelivery({
              ...editingDelivery,
              phone: event.target.value
            })
          }
        />
      </label>
    </div>

    <div className="delivery-edit-actions">
      <button
        type="button"
        className="secondary-button"
        onClick={() => setEditingDelivery(null)}
      >
        Cancel
      </button>

      <button
        type="button"
        className="primary-button"
        onClick={() => void updateDeliveryRecord(editingDelivery)}
      >
        Save Changes
      </button>
    </div>
  </div>
)}

{isAddDeliveryOpen && (
  <div className="route-section">
    <h2>Add New Delivery</h2>
    <p>Enter recipient details and search for the delivery address.</p>

    <div className="location-form">
      <label>
        Recipient Name
        <input
          type="text"
          placeholder="Enter recipient name"
          value={newDeliveryName}
          onChange={(event) => setNewDeliveryName(event.target.value)}
        />
      </label>

      <label>
        Phone Number
        <input
          type="tel"
          placeholder="Enter phone number"
          value={newDeliveryPhone}
          onChange={(event) => setNewDeliveryPhone(event.target.value)}
        />
      </label>
    </div>

    <div className="location-form">
      <label>
        Delivery Address
        <input
          type="text"
          placeholder="Enter delivery address, city or postal code"
          value={newDeliveryAddress}
          onChange={(event) => {
            setNewDeliveryAddress(event.target.value)
            setNewDeliveryCoordinates(null)
            setDeliveryAddressResults([])
            setDeliveryAddressError('')
          }}
        />
      </label>

      <button
        className="primary-button"
        type="button"
        onClick={() => void searchNewDeliveryAddress()}
        disabled={isSearchingDeliveryAddress}
      >
        {isSearchingDeliveryAddress ? 'Searching...' : 'Find Address'}
      </button>
    </div>

    {deliveryAddressError && (
      <p className="optimizer-error">{deliveryAddressError}</p>
    )}

    {deliveryAddressResults.length > 0 && (
      <div className="location-list">
        {deliveryAddressResults.map((result) => (
          <div className="location-item" key={result.placeId}>
            <div className="location-details">
              <h3>{result.displayName}</h3>
              <p>
                Coordinates: {result.lat.toFixed(6)}, {result.lng.toFixed(6)}
              </p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setNewDeliveryAddress(result.displayName)
                setNewDeliveryCity(result.city)
                setNewDeliveryCoordinates({
                  lat: result.lat,
                  lng: result.lng
                })
                setDeliveryAddressResults([])
                setDeliveryAddressError('')
              }}
            >
              Select Address
            </button>
          </div>
        ))}
      </div>
    )}

    <button
      type="button"
      className="primary-button"
      onClick={() => void createDeliveryRecord()}
    >
      Save Delivery
    </button>

    <button
      type="button"
      className="secondary-button"
      onClick={() => setIsAddDeliveryOpen(false)}
    >
      Cancel
    </button>
  </div>
)}

<div className="delivery-controls">
      <input
       className="delivery-search-input"
        type="text"
        placeholder="Search by recipient, phone or address..."
        value={deliverySearch}
        onChange={(event) => setDeliverySearch(event.target.value)}
      />

     <div className="delivery-filter-wrapper" ref={deliveryFilterRef}>
  <button
    type="button"
    className={`delivery-filter-trigger ${isDeliveryFilterOpen ? 'open' : ''}`}
    onClick={() => setIsDeliveryFilterOpen((previous) => !previous)}
    aria-expanded={isDeliveryFilterOpen}
  >
    <span>{deliveryStatusFilter === 'All' ? 'All Statuses' : deliveryStatusFilter}</span>
    <span className="delivery-filter-arrow">⌄</span>
  </button>

  {isDeliveryFilterOpen && (
    <div className="delivery-filter-menu">
      {['All', 'Pending', 'In Progress', 'Completed'].map((status) => (
        <button
          type="button"
          key={status}
          className={`delivery-filter-option ${
            deliveryStatusFilter === status ? 'selected' : ''
          }`}
          onClick={() => {
            setDeliveryStatusFilter(status)
            setIsDeliveryFilterOpen(false)
          }}
        >
          <span>{status === 'All' ? 'All Statuses' : status}</span>
          {deliveryStatusFilter === status && <span>✓</span>}
        </button>
      ))}
    </div>
    
    )}
</div>
</div>
  

      {isLoadingDeliveries ? (
        <p>Loading deliveries...</p>
      ) : deliveryLoadError ? (
        <p className="optimizer-error">{deliveryLoadError}</p>
      ) : filteredDeliveries.length === 0 ? (
        
<div className="empty-state">
  <h3>No deliveries found</h3>
  <p>Your delivery records will appear here.</p>
</div>
) : (
  <div className="delivery-list">
    {filteredDeliveries.map((delivery) => (
      <div className="delivery-card" key={delivery.id}>
        <div className="delivery-card-details">
          <h3>{delivery.recipientName}</h3>
          <p>{delivery.phone}</p>
          <p>{delivery.address}, {delivery.city}</p>
        </div>

        <span
          className={`delivery-status-badge ${delivery.status
            .toLowerCase()
            .replace(' ', '-')}`}
        >
          {delivery.status}
        </span>
        <button
  type="button"
  className="secondary-button"
  onClick={() => setEditingDelivery(delivery)}
>
  Edit
</button>
<button
  type="button"
  className="danger-button"
  onClick={() => void deleteDeliveryRecord(delivery.id)}
>
  Delete
</button>
      </div>
    ))}
  </div>
)}
</section>
</>

        

) : (
  <header className="topbar">
    <div>
      <p className="eyebrow">DELIVERY MANAGEMENT</p>
      <h1>{activePage}</h1>
      <p>This section will be implemented in a future step.</p>
    </div>
  </header>
)}

{isSaveRouteModalOpen && (
  <div className="modal-overlay">
    <div className="save-route-modal">
      <h2>Save Route</h2>
      <p>Enter a name for your optimized route.</p>

      <input
        type="text"
        placeholder="Route name"
        value={routeName}
        onChange={(event) => setRouteName(event.target.value)}
        autoFocus
      />

      <div className="modal-actions">
        <button
          className="secondary-button"
          onClick={() => {
            setIsSaveRouteModalOpen(false)
            setRouteName('')
          }}
        >
          Cancel
        </button>

        <button
          className="primary-button"
          onClick={() => void saveCurrentRoute()}
          disabled={!routeName.trim()}
        >
          Save
        </button>
      </div>
    </div>
  </div>
)}


      </main>

    </div>

  )

}



export default App
