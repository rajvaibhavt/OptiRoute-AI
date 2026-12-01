
import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

interface RouteLocation {
  name: string
  x: number
  y: number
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

const api = {
  optimizeRoute: (
    request: RouteOptimizationRequest
  ): Promise<RouteOptimizationResult> =>
    ipcRenderer.invoke(
      'route:optimize',
      request
    ) as Promise<RouteOptimizationResult>,

  geocodeAddress: (query: string) =>
    ipcRenderer.invoke('geocode:address', query),
   
  getSavedRoutes: (): Promise<SavedRoute[]> =>
    ipcRenderer.invoke('saved-routes:list') as Promise<SavedRoute[]>,

  saveRoute: (route: SavedRoute): Promise<SavedRoute[]> =>
    ipcRenderer.invoke('saved-routes:save', route) as Promise<SavedRoute[]>,

  deleteSavedRoute: (id: string): Promise<SavedRoute[]> =>
    ipcRenderer.invoke('saved-routes:delete', id) as Promise<SavedRoute[]>,

  getRouteHistory: (): Promise<RouteHistoryEntry[]> =>
  ipcRenderer.invoke('route-history:list') as Promise<RouteHistoryEntry[]>,

deleteRouteHistory: (id: string): Promise<RouteHistoryEntry[]> =>
  ipcRenderer.invoke('route-history:delete', id) as Promise<RouteHistoryEntry[]>,

getDeliveries: (): Promise<Delivery[]> =>
  ipcRenderer.invoke('deliveries:list'),

addDelivery: (delivery: Delivery): Promise<Delivery[]> =>
  ipcRenderer.invoke('deliveries:add', delivery),

updateDelivery: (delivery: Delivery): Promise<Delivery[]> =>
  ipcRenderer.invoke('deliveries:update', delivery),

deleteDelivery: (id: string): Promise<Delivery[]> =>
  ipcRenderer.invoke('deliveries:delete', id),

}

  
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI

  // @ts-ignore
  window.api = api
}
