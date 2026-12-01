import { useEffect, useState } from 'react';
import { subscribe } from './db';
export function useLive(name) {
  const [data, setData] = useState([]);
  useEffect(() => subscribe(name, setData), [name]);
  return data;
}
