import { useState, useEffect, useRef, useCallback } from 'react';
import { calculateSpeed } from '../utils/helpers';

const MAX_POSITIONS = 15;
const MAX_SPEEDS = 30;
const FETCH_INTERVAL = 15000;

async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data.address || {};
    return (
      addr.city ||
      addr.town ||
      addr.village ||
      addr.county ||
      addr.state ||
      addr.country ||
      data.display_name?.split(',')[0] ||
      null
    );
  } catch {
    return null;
  }
}

export function useISS() {
  const [position, setPosition] = useState(null);
  const [trajectory, setTrajectory] = useState([]);
  const [speed, setSpeed] = useState(0);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [astronauts, setAstronauts] = useState([]);
  const [astronautCount, setAstronautCount] = useState(0);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const prevPosRef = useRef(null);
  const intervalRef = useRef(null);
  const geocodeTimerRef = useRef(null);

  const fetchISS = useCallback(async () => {
    try {
      const res = await fetch('http://api.open-notify.org/iss-now.json');
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      const lat = parseFloat(data.iss_position.latitude);
      const lng = parseFloat(data.iss_position.longitude);
      const newPos = { lat, lng, timestamp: data.timestamp };

      const currentSpeed = calculateSpeed(prevPosRef.current, newPos, FETCH_INTERVAL / 1000);
      prevPosRef.current = newPos;

      setPosition(newPos);
      setSpeed(currentSpeed);
      setLastUpdated(new Date());
      setTrajectory(prev => [...prev, newPos].slice(-MAX_POSITIONS));
      setSpeedHistory(prev =>
        [...prev, { time: new Date().toLocaleTimeString(), speed: currentSpeed }].slice(-MAX_SPEEDS)
      );
      setError(null);
      setLoading(false);

      clearTimeout(geocodeTimerRef.current);
      geocodeTimerRef.current = setTimeout(async () => {
        const loc = await reverseGeocode(lat, lng);
        setLocation(loc);
      }, 1000);
    } catch (err) {
      setError('Failed to fetch ISS position. Check your connection.');
      setLoading(false);
    }
  }, []);

  const fetchAstronauts = useCallback(async () => {
    try {
      const res = await fetch('http://api.open-notify.org/astros.json');
      const data = await res.json();
      setAstronauts(data.people);
      setAstronautCount(data.number);
    } catch {}
  }, []);

  const refresh = useCallback(() => {
    fetchISS();
    fetchAstronauts();
  }, [fetchISS, fetchAstronauts]);

  useEffect(() => {
    fetchISS();
    fetchAstronauts();
    intervalRef.current = setInterval(fetchISS, FETCH_INTERVAL);
    return () => {
      clearInterval(intervalRef.current);
      clearTimeout(geocodeTimerRef.current);
    };
  }, [fetchISS, fetchAstronauts]);

  return {
    position, trajectory, speed, speedHistory,
    astronauts, astronautCount, location,
    loading, error, lastUpdated, refresh,
  };
}
