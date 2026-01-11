const EmissionFactors = {
    // Emissions in kg CO2 per km
    bike: 0,
    car: 0.12,  // Average car ~120g/km -> 0.12kg/km
    bus: 0.08,  // Bus per passenger ~60-80g/km but let's assume per vehicle or per person-trip average. Let's use 0.08 per passenger assuming high occupancy or general factor for eco-comparison. Wait, car is 0.12. Bus should be lower per person. Let's stick to standard averages.
                // Actually, let's look at the result in the screenshot: 51.60 kg for 430km via car. 
                // 51.60 / 430 = 0.12. Perfect.
    truck: 0.85, // Truck is heavy.
    plane: 0.20, // Approx 200g/km per passenger for short haul
    train: 0.05  // Approx 50g/km per passenger (combustion/diesel mix)
};

window.EmissionFactors = EmissionFactors;
