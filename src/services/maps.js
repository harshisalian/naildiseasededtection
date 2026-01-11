export const findNearbyDoctors = async (latitude, longitude, searchTerm = 'doctor') => {
  try {
    // Check if we should use direct API or Netlify function
    const useNetlifyFunction = import.meta.env.PROD || import.meta.env.VITE_USE_NETLIFY_FUNCTIONS === 'true';
    
    let data;

    if (useNetlifyFunction) {
      // Use Netlify function (production or netlify dev)
      const functionUrl = '/.netlify/functions/tomtom-search';
      const response = await fetch(`${functionUrl}?lat=${latitude}&lon=${longitude}&query=${encodeURIComponent(searchTerm)}`);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || 'Failed to fetch nearby providers');
      }

      data = await response.json();
    } else {
      // Use direct TomTom API call (npm run dev with .env)
      const apiKey = import.meta.env.VITE_TOMTOM_API_KEY;
      
      if (!apiKey) {
        throw new Error('TomTom API key not configured. Set VITE_TOMTOM_API_KEY in your .env file.');
      }

      const radius = 6000;
      const limit = 10;
      const url = `https://api.tomtom.com/search/2/categorySearch/${encodeURIComponent(searchTerm)}.json?lat=${latitude}&lon=${longitude}&radius=${radius}&limit=${limit}&key=${apiKey}&language=en-GB`;

      const response = await fetch(url);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.errorText || 'TomTom API call failed');
      }

      const tomtomData = await response.json();

      // Transform TomTom response to match our format
      const results = (tomtomData.results || []).map((result) => {
        const poi = result.poi || {};
        const address = result.address || {};
        const position = result.position || {};

        const formatDistance = (meters) => {
          if (typeof meters !== 'number' || Number.isNaN(meters)) return null;
          if (meters < 1000) return `${Math.round(meters)} m`;
          return `${(meters / 1000).toFixed(1)} km`;
        };

        return {
          name: poi.name || 'Medical Provider',
          address: address.freeformAddress || 'Address unavailable',
          phone: poi.phone || null,
          distance: formatDistance(result.dist),
          rating: poi.rating || 'N/A',
          url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(poi.name || 'Doctor')}%20@${position.lat},${position.lon}`,
          categories: poi.categories || [],
          isOpen: poi.openingHours?.isOpen ?? null
        };
      });

      data = { results };
    }

    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.slice(0, 6).map(place => ({
      name: place.name,
      address: place.address,
      phone: place.phone,
      distance: place.distance,
      rating: place.rating || 'N/A',
      url: place.url,
      categories: place.categories,
      isOpen: place.isOpen ?? false
    }));
  } catch (error) {
    console.error('Error finding nearby doctors:', error);
    throw new Error(error.message || 'Unable to find nearby doctors. Please try again later.');
  }
};

export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location';
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location permissions.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
};
