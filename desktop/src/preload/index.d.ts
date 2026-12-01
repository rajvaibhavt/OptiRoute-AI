
import type { ElectronAPI } from '@electron-toolkit/preload'

interface RouteLocation {
  name: string
  x: number
  y: number
}

interface GeocodeResult {
  placeId: number
  displayName: string
  city: string
  lat: number
  lng: number
}

interface RouteOptimizationRequest {
  warehouse: RouteLocation
  locations: RouteLocation[]
}

interface RouteOptimizationResult {
  distance: number
  duration: number
  originalDistance: number
  route: string[]
  geometry: [number, number][]
}


interface SavedRouteLocation {
  id: number
  name: string
  address: string
  city: string
  x: number
  y: number
  lat: number
  lng: number
}
interface SavedRoute {
  id: string
  name: string
  savedAt: string
  warehouse: SavedRouteLocation
  locations: SavedRouteLocation[]
  optimizedRoute: string[]
  optimizedDistance: number | null
  optimizedDuration: number | null
  originalDistance: number | null
  optimizedGeometry: [number, number][]
}

interface RouteHistoryLocation {
  name: string
  x: number
  y: number
}

interface RouteHistoryEntry {
  id: string
  optimizedAt: string
  warehouse: RouteHistoryLocation
  locations: RouteHistoryLocation[]
  optimizedRoute: string[]
  optimizedDistance: number
  optimizedDuration: number
  originalDistance: number
  optimizedGeometry: [number, number][]
}

type DeliveryStatus = 'Pending' | 'In Progress' | 'Completed'

interface Delivery {
  id: string
  recipientName: string
  phone: string
  address: string
  city: string
  lat: number
  lng: number
  status: DeliveryStatus
  createdAt: string
  updatedAt: string
}
interface OptiRouteAPI {
  optimizeRoute(
    request: RouteOptimizationRequest
  ): Promise<RouteOptimizationResult>

  geocodeAddress(query: string): Promise<GeocodeResult[]>

  getSavedRoutes(): Promise<SavedRoute[]>,

  saveRoute(route: SavedRoute): Promise<SavedRoute[]>

  deleteSavedRoute(id: string): Promise<SavedRoute[]>

getRouteHistory(): Promise<RouteHistoryEntry[]>

deleteRouteHistory(id: string): Promise<RouteHistoryEntry[]>

 // Deliveries
  getDeliveries(): Promise<Delivery[]>

  addDelivery(delivery: Delivery): Promise<Delivery[]>

  updateDelivery(delivery: Delivery): Promise<Delivery[]>

  deleteDelivery(id: string): Promise<Delivery[]>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: OptiRouteAPI
  }
}

export {}
