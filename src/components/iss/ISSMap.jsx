import React from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom ISS icon
const issIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/1043/1043534.png',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
});

// Component to auto-center map when position changes
function ChangeView({ center }) {
  const map = useMap();
  map.setView(center, map.getZoom());
  return null;
}

const ISSMap = ({ currentPosition, path }) => {
  if (!currentPosition) return <div className="h-full w-full flex items-center justify-center">Loading Map...</div>;

  const center = [currentPosition.lat, currentPosition.lng];
  const polylinePositions = path.map(p => [p.lat, p.lng]);

  return (
    <MapContainer 
      center={center} 
      zoom={3} 
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ChangeView center={center} />
      <Marker position={center} icon={issIcon}>
        <Popup>
          ISS Current Location <br /> 
          Lat: {currentPosition.lat.toFixed(4)} <br /> 
          Lng: {currentPosition.lng.toFixed(4)}
        </Popup>
      </Marker>
      <Polyline positions={polylinePositions} color="#3b82f6" weight={3} opacity={0.6} />
    </MapContainer>
  );
};

export default ISSMap;
