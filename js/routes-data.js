const RoutesData = {
    // Mock database of distances (km)
    // Structure: "key": { road: X, air: Y, rail: Z }
    // Key formed by sort(city1, city2).join('-') to handle bidirectional
    routes: {
        "rio de janeiro-são paulo": { road: 430, air: 360, rail: 400 },
        "são paulo-sinop": { road: 2200, air: 1650, rail: 2000 }, // Approximate values
        "curitiba-são paulo": { road: 408, air: 340, rail: 380 }
    },

    getDistance: function(origin, destination, transportType) {
        // Normalize strings for key generation
        const c1 = this.normalizeCity(origin);
        const c2 = this.normalizeCity(destination);
        
        if (!c1 || !c2) return 0;
        
        const key = [c1, c2].sort().join('-');
        const route = this.routes[key];

        if (!route) {
            // Default random fallback if route not found, just for demo persistence
            // returning a 'sensible' random based on hash of string length
            return 100 + (c1.length + c2.length) * 10;
        }

        // Determine mode category
        let mode = 'road';
        if (transportType === 'plane') mode = 'air';
        if (transportType === 'train') mode = 'rail';

        return route[mode] || route['road'];
    },

    normalizeCity: function(city) {
        // Simple helper to match "Sinop - MT" to "sinop"
        return city.toLowerCase().split('-')[0].trim();
    }
};

window.RoutesData = RoutesData;
