export async function detectLanguageByGeolocation(): Promise<
  'uk' | 'en' | null
> {
  if (typeof window === 'undefined' || !('geolocation' in navigator)) {
    return null;
  }
  try {
    const position = await new Promise<GeolocationPosition | null>(
      (resolve) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve(pos),
          () => resolve(null),
          { maximumAge: 3600000, timeout: 5000 }
        );
      }
    );
    if (!position) return null;
    const { latitude, longitude } = position.coords;
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    const resp = await fetch(url);
    const data = (await resp.json()) as Record<string, unknown>;
    const countryCode =
      (data?.countryCode as string) ||
      (data?.countryCodeAlpha2 as string) ||
      '';
    return countryCode === 'UA' ? 'uk' : 'en';
  } catch {
    return null;
  }
}
