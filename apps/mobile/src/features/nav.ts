import { useRouter } from 'expo-router';

/** Zurück, oder zum Start, wenn es keine Vorgängerseite gibt (z. B. Direktaufruf im Web). */
export function useGoBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}
