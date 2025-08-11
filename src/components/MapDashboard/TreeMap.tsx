import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import { Site, Tree } from '../../types';

interface TreeMapProps {
  sites: Site[];
  trees: Tree[];
  selectedTree: Tree | null;
  selectedSite: Site | null;
  onTreeSelect: (tree: Tree) => void;
  onSiteSelect: (site: Site) => void;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  } | null;
}

export const TreeMap: React.FC<TreeMapProps> = ({
  sites,
  trees,
  selectedTree,
  selectedSite,
  onTreeSelect,
  onSiteSelect,
  bounds
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [initialBoundsSet, setInitialBoundsSet] = useState(false);
  
  const mapboxToken = 'pk.eyJ1IjoiY2Fub3B5Y29uc3VsdGluZyIsImEiOiJjbGtscXZwMmUwZGluM3RueXJlcTVicXFwIn0.Z1J0RhErh8KpyA7Q0CfHiQ';

  // Set Mapbox access token
  mapboxgl.accessToken = mapboxToken;

  // Memoize health status colors
  const healthColors = useMemo(() => ({
    excellent: '#10B981',
    good: '#3B82F6', 
    fair: '#F59E0B',
    poor: '#EF4444',
    default: '#6B7280'
  }), []);

  const getHealthStatusColor = useCallback((status: string) => {
    return healthColors[status?.toLowerCase() as keyof typeof healthColors] || healthColors.default;
  }, [healthColors]);

  // Pre-calculate tree counts per site for efficiency
  const treeCountsBySite = useMemo(() => {
    const counts = sites.reduce((acc, site) => {
      const treeCount = trees.filter(tree => tree.siteId === site.id).length;
      acc[site.id] = treeCount;
      return acc;
    }, {} as Record<string, number>);
    
    return counts;
  }, [trees, sites]);

  // Filter trees and sites that have coordinates - show ALL trees but filter display
  const validTrees = useMemo(() => {
    return trees.filter(tree => {
      if (!tree.latitude || !tree.longitude) return false;
      
      const lat = Number(tree.latitude);
      const lng = Number(tree.longitude);
      
      return !isNaN(lat) && !isNaN(lng) && 
             isFinite(lat) && isFinite(lng) &&
             lat >= -90 && lat <= 90 &&
             lng >= -180 && lng <= 180;
    });
  }, [trees]);

  const validSites = useMemo(() => {
    return sites.filter(site => {
      if (!site.latitude || !site.longitude) return false;
      
      const lat = Number(site.latitude);
      const lng = Number(site.longitude);
      
      return !isNaN(lat) && !isNaN(lng) && 
             isFinite(lat) && isFinite(lng) &&
             lat >= -90 && lat <= 90 &&
             lng >= -180 && lng <= 180;
    });
  }, [sites]);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = new mapboxgl.Map({
      container: mapRef.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [0, 0], // Temporary center, will be updated when bounds are set
      zoom: 1
    });

    map.on('load', () => {
      setMapLoaded(true);
    });

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Set initial bounds when map loads to show all sites
  useEffect(() => {
    if (!mapLoaded || !mapInstanceRef.current || !bounds) return;

    console.log('🗺️ Setting initial map bounds to show all sites');
    
    mapInstanceRef.current.fitBounds([
      [bounds.west, bounds.south],
      [bounds.east, bounds.north]
    ], { 
      padding: 50,
      maxZoom: 15
    });
    
    setInitialBoundsSet(true);
  }, [mapLoaded, bounds]);

  const updateMapData = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove existing layers and sources
    ['trees-layer', 'sites-layer'].forEach(layerId => {
      if (map.getLayer(layerId)) {
        map.removeLayer(layerId);
      }
    });

    ['trees-source', 'sites-source'].forEach(sourceId => {
      if (map.getSource(sourceId)) {
        map.removeSource(sourceId);
      }
    });

    // Add tree data as GeoJSON source
    if (validTrees.length > 0) {
      const treeFeatures = validTrees.map(tree => {
        return {
          type: 'Feature' as const,
          geometry: {
            type: 'Point' as const,
            coordinates: [tree.longitude as number, tree.latitude as number]
          },
          properties: {
            id: tree.id,
            treeId: tree.treeId || 'N/A',
            species: tree.species,
            health: tree.healthStatus,
            height: tree.height,
            diameter: tree.diameter,
            siteId: tree.siteId,
            color: getHealthStatusColor(tree.healthStatus),
            selected: selectedTree?.id === tree.id
          }
        };
      });

      map.addSource('trees-source', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: treeFeatures
        }
      });

      // Add tree layer
      map.addLayer({
        id: 'trees-layer',
        type: 'circle',
        source: 'trees-source',
        paint: {
          'circle-radius': [
            'case',
            ['get', 'selected'],
            8,
            6
          ],
          'circle-color': ['get', 'color'],
          'circle-stroke-width': [
            'case',
            ['get', 'selected'],
            3,
            2
          ],
          'circle-stroke-color': [
            'case',
            ['get', 'selected'],
            '#3B82F6',
            '#ffffff'
          ]
        }
      });

      // Add click handler for trees
      map.on('click', 'trees-layer', (e) => {
        if (e.features && e.features[0]) {
          const feature = e.features[0];
          const treeId = feature.properties?.id;
          const tree = trees.find(t => t.id === treeId);
          if (tree) {
            onTreeSelect(tree);
          }
        }
      });

      // Add popup on hover
      map.on('mouseenter', 'trees-layer', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        
        if (e.features && e.features[0]) {
          const feature = e.features[0];
          const coords = (feature.geometry as any).coordinates.slice();
          
          new mapboxgl.Popup({ offset: 25 })
            .setLngLat(coords)
            .setHTML(`
              <div class="tree-popup">
                <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">Tree #${feature.properties?.treeId}</h3>
                <p style="margin: 0 0 4px 0; font-size: 11px; color: #888;">ID: ${feature.properties?.id}</p>
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">${feature.properties?.species || 'Unknown species'}</p>
                <p style="margin: 0 0 4px 0; font-size: 12px;">Height: ${feature.properties?.height?.toFixed(1) || 'N/A'}m</p>
                <p style="margin: 0 0 4px 0; font-size: 12px;">Diameter: ${feature.properties?.diameter?.toFixed(0) || 'N/A'}cm</p>
                <p style="margin: 0; font-size: 12px;">Health: <span style="color: ${feature.properties?.color}; font-weight: bold; text-transform: capitalize;">${feature.properties?.health || 'Unknown'}</span></p>
              </div>
            `)
            .addTo(map);
        }
      });

      map.on('mouseleave', 'trees-layer', () => {
        map.getCanvas().style.cursor = '';
        // Remove popup
        const popups = document.getElementsByClassName('mapboxgl-popup');
        if (popups.length) {
          popups[0].remove();
        }
      });
    }

    // Add site data as GeoJSON source
    if (validSites.length > 0) {
      const siteFeatures = validSites.map(site => {
        // Get tree count for this site using site.id as key
        const siteTreeCount = treeCountsBySite[site.id] || 0;

        return {
          type: 'Feature' as const,
          geometry: {
            type: 'Point' as const,
            coordinates: [site.longitude as number, site.latitude as number]
          },
          properties: {
            id: site.id,
            name: site.name,
            location: site.location,
            treeCount: siteTreeCount,
            selected: selectedSite?.id === site.id
          }
        };
      });

      map.addSource('sites-source', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: siteFeatures
        }
      });

      // Add site layer
      map.addLayer({
        id: 'sites-layer',
        type: 'circle',
        source: 'sites-source',
        paint: {
          'circle-radius': [
            'case',
            ['get', 'selected'],
            12,
            10
          ],
          'circle-color': '#3B82F6',
          'circle-stroke-width': [
            'case',
            ['get', 'selected'],
            3,
            2
          ],
          'circle-stroke-color': [
            'case',
            ['get', 'selected'],
            '#3B82F6',
            '#ffffff'
          ]
        }
      });

      // Add click handler for sites
      map.on('click', 'sites-layer', (e) => {
        if (e.features && e.features[0]) {
          const feature = e.features[0];
          const siteId = feature.properties?.id;
          const site = sites.find(s => s.id === siteId);
          if (site) {
            onSiteSelect(site);
          }
        }
      });

      // Add popup on hover for sites
      map.on('mouseenter', 'sites-layer', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        
        if (e.features && e.features[0]) {
          const feature = e.features[0];
          const coords = (feature.geometry as any).coordinates.slice();
          
          new mapboxgl.Popup({ offset: 25 })
            .setLngLat(coords)
            .setHTML(`
              <div class="site-popup">
                <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">${feature.properties?.name}</h3>
                <p style="margin: 0 0 4px 0; font-size: 12px;">Trees: ${feature.properties?.treeCount}</p>
                <p style="margin: 0; font-size: 12px;">Location: ${feature.properties?.location || 'N/A'}</p>
              </div>
            `)
            .addTo(map);
        }
      });

      map.on('mouseleave', 'sites-layer', () => {
        map.getCanvas().style.cursor = '';
        // Remove popup
        const popups = document.getElementsByClassName('mapboxgl-popup');
        if (popups.length) {
          popups[0].remove();
        }
      });
    }
  }, [validTrees, validSites, selectedTree, selectedSite, trees, sites, treeCountsBySite, getHealthStatusColor, onTreeSelect, onSiteSelect]);

  // Update map data and bounds when data changes
  useEffect(() => {
    if (!mapLoaded || !mapInstanceRef.current) return;

    updateMapData();

    // Fit bounds if available and we have trees (but only for filter changes, not initial load)
    if (bounds && (validTrees.length > 0 || validSites.length > 0) && initialBoundsSet) {
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.fitBounds([
            [bounds.west, bounds.south],
            [bounds.east, bounds.north]
          ], { 
            padding: 50,
            maxZoom: 15 // Prevent zooming too close
          });
        }
      }, 500); // Give more time for layers to load
    }
  }, [mapLoaded, updateMapData, bounds, validTrees.length, validSites.length, initialBoundsSet]);

  return (
    <div className="h-full relative">
      {/* Map Container */}
      <div ref={mapRef} className="w-full h-full" />

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-xs z-10">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">Tree Health Status</h4>
        <div className="space-y-1">
          {[
            { status: 'excellent', label: 'Excellent', color: '#10B981' },
            { status: 'good', label: 'Good', color: '#3B82F6' },
            { status: 'fair', label: 'Fair', color: '#F59E0B' },
            { status: 'poor', label: 'Poor', color: '#EF4444' }
          ].map(({ status, label, color }) => {
            const count = trees.filter(tree => tree.healthStatus?.toLowerCase() === status).length;
            return (
              <div key={status} className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full border border-white shadow-sm"
                  style={{ backgroundColor: color }}
                ></div>
                <span className="text-xs text-gray-700">{label} ({count})</span>
              </div>
            );
          })}
        </div>
        
        <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600">
          <div>Sites: {validSites.length}</div>
          <div>Trees: {validTrees.length}</div>
        </div>
      </div>

      {/* No Data Message */}
      {validTrees.length === 0 && validSites.length === 0 && (trees.length > 0 || sites.length > 0) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 pointer-events-none">
          <div className="bg-white rounded-lg p-6 text-center">
            <div className="h-12 w-12 text-gray-400 mx-auto mb-4">🌳</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Valid Locations</h3>
            <p className="text-sm text-gray-600">
              No trees or sites with valid coordinates found for the current selection.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};