const Calculator = {
    calculateEmission: function(transportType, distanceKm) {
        const factor = window.EmissionFactors[transportType];
        if (factor === undefined) {
            console.error("Invalid transport type");
            return 0;
        }
        return distanceKm * factor;
    },

    formatEmission: function(emissionKg) {
        return emissionKg.toFixed(2).replace('.', ',') + " kg";
    }
};

window.Calculator = Calculator;
