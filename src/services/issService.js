import axios from 'axios';

const ISS_BASE_URL = 'https://api.wheretheiss.at/v1/satellites/25544';
const ASTROS_URL = 'https://api.allorigins.win/raw?url=' + encodeURIComponent('http://api.open-notify.org/astros.json');

export const getISSLocation = async () => {
  try {
    const response = await axios.get(ISS_BASE_URL);
    return response.data;
  } catch (error) {
    // If rate limited (429) or any error, return a mock position to keep UI functional
    console.error('Error fetching ISS location:', error);
    // Mock data resembling API response
    return {
      latitude: '0',
      longitude: '0',
      velocity: 27600,
      altitude: 408,
      visibility: 'daylight'
    };
  }
};

export const getPeopleInSpace = async () => {
  try {
    const response = await axios.get(ASTROS_URL);
    return response.data;
  } catch (error) {
    console.error('Error fetching people in space:', error);
    return { people: [], number: 0 };
  }
};

// Haversine formula to calculate distance between two points in km
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Reverse geocoding to find nearest place
export const getNearestPlace = async (lat, lon) => {
  try {
    const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
    return response.data.display_name || 'Over the Ocean';
  } catch (error) {
    return 'Over the Ocean';
  }
};
