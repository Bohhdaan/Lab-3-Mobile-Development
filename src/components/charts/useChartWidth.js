import { useCallback, useState } from 'react';

export default function useChartWidth(initial = 300) {
  const [width, setWidth] = useState(initial);
  const onLayout = useCallback((event) => {
    const next = Math.round(event.nativeEvent.layout.width);
    if (next > 0) setWidth(next);
  }, []);
  return [width, onLayout];
}
