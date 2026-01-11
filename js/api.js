const API = {
    // Nominatim (OpenStreetMap) for Geocoding
    searchCity: async function(query) {
        if (query.length < 3) return [];
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&limit=5`);
            const data = await response.json();
            return data.map(item => ({
                name: this.formatAddress(item),
                lat: item.lat,
                lon: item.lon
            }));
        } catch (error) {
            console.error("Error searching city:", error);
            return [];
        }
    },

    formatAddress: function(item) {
        const address = item.address;
        
        // Try to find the city/name component
        const city = address.city || address.town || address.village || address.municipality || address.county || address.state_district || address.region || item.name;
        
        const state = address.state || address.region || address.state_district;
        const country = address.country;
        
        // If we still don't have a city name, try to parse display_name
        if (!city) {
            return item.display_name.split(',').slice(0, 3).join(',');
        }

        let formatted = city;
        if (state && state !== city) formatted += ` - ${state}`;
        if (country) formatted += `, ${country}`;
        
        return formatted;
    },

    // OSRM for Road Calculation
    getRouteDistance: async function(lat1, lon1, lat2, lon2, mode = 'driving') {
        try {
            // OSRM uses lon,lat
            const profile = mode === 'bike' ? 'bike' : 'car'; // OSRM profiles: car, bike, foot
            // Using standard public OSRM server (demo only, respecting usage limits)
            const response = await fetch(`https://router.project-osrm.org/route/v1/${profile}/${lon1},${lat1};${lon2},${lat2}?overview=false`);
            const data = await response.json();
            
            if (data.code === 'Ok' && data.routes.length > 0) {
                // Distance is in meters
                return data.routes[0].distance / 1000;
            }
            return 0;
        } catch (error) {
            console.error("Error getting route:", error);
            return 0;
        }
    },

    // Haversine formula for "Air" distance (straight line)
    getAirDistance: function(lat1, lon1, lat2, lon2) {
        const R = 6371; // Radius of Earth in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    },

    deg2rad: function(deg) {
        return deg * (Math.PI / 180);
    }
};

window.API = API;
