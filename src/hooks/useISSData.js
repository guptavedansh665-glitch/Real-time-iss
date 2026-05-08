import { useState, useEffect, useCallback, useRef } from 'react';
import { getISSLocation, getPeopleInSpace, calculateDistance, getNearestPlace } from '../services/issService';

export const useISSData = () => {
  const [currentPosition, setCurrentPosition] = useState(null);
  const [path, setPath] = useState([]);
  const [speed, setSpeed] = useState(0);
  const [people, setPeople] = useState({ people: [], number: 0 });
  const [locationName, setLocationName] = useState('Loading...');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]); // For chart data
  const [autoRefresh, setAutoRefresh] = useState(true);

  const lastUpdateRef = useRef(null);
  const lastPosRef = useRef(null);

  const fetchISS = useCallback(async () => {
    try {
      const data = await getISSLocation();
      const now = Date.now();

      const newPos = {
        lat: parseFloat(data.latitude),
        lng: parseFloat(data.longitude),
        timestamp: now,
      };

      // Speed calculation
      if (lastPosRef.current && lastUpdateRef.current) {
        const distance = calculateDistance(
          lastPosRef.current.lat,
          lastPosRef.current.lng,
          newPos.lat,
          newPos.lng,
        );
        const timeDiffHours = (now - lastUpdateRef.current) / (1000 * 60 * 60);
        const calcSpeed = timeDiffHours > 0 ? distance / timeDiffHours : 0;
        setSpeed(data.velocity || calcSpeed);
      } else if (data.velocity) {
        setSpeed(data.velocity);
      }

      setCurrentPosition(newPos);
      setPath(prev => [...prev.slice(-14), newPos]); // keep last 15 positions
      setHistory(prev => [...prev.slice(-29), { speed: data.velocity || speed, time: new Date().toLocaleTimeString() }]);

      lastPosRef.current = newPos;
      lastUpdateRef.current = now;

      // Reverse geocode
      const name = await getNearestPlace(newPos.lat, newPos.lng);
      setLocationName(name);

      setLoading(false);
      setError(null);
    } catch (err) {
      setError('Failed to track ISS');
      console.error(err);
    }
  }, []);

  const refreshISS = () => {
    setLoading(true);
    fetchISS();
  };

  const toggleAutoRefresh = () => setAutoRefresh(prev => !prev);

  useEffect(() => {
    // Initial fetch
    fetchISS();
    getPeopleInSpace().then(setPeople);
    // Interval handling based on autoRefresh flag
    let interval = null;
    if (autoRefresh) {
      interval = setInterval(fetchISS, 15000);
    }
    return () => interval && clearInterval(interval);
  }, [fetchISS, autoRefresh]);

  return { currentPosition, path, speed, people, locationName, loading, error, history, refreshISS, autoRefresh, toggleAutoRefresh };
};
