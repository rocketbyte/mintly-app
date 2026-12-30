import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { Reserved } from '@/components/primitives';

/** Draws its content when scrolling brings it near the screen. On the phone apps, at once. */
export function WhenNear({ children, place: shape }: { children: ReactNode; /** What keeps its place until then. */ place?: ReactNode }) {
  const [isNear, setNear] = useState(Platform.OS !== 'web');
  const place = useRef<View>(null);

  useEffect(() => {
    if (isNear) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '200px' });
    observer.observe(place.current as unknown as Element);
    return () => observer.disconnect();
  }, [isNear]);

  return isNear ? (
    children
  ) : (
    <View ref={place} style={!shape && { height: 1 }}>
      <Reserved value={true}>{shape}</Reserved>
    </View>
  );
}
