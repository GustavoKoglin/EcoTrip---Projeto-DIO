const UI = {
    coords: {
        origin: null,
        destination: null
    },

    init: function() {
        this.cacheDOM();
        this.bindEvents();
        this.selectedTransport = 'car';
    },

    cacheDOM: function() {
        this.originInput = document.getElementById('origin');
        this.originSuggestions = document.getElementById('origin-suggestions');
        
        this.destinationInput = document.getElementById('destination');
        this.destinationSuggestions = document.getElementById('destination-suggestions');

        this.distanceInput = document.getElementById('distance');
        this.distanceHint = document.getElementById('distance-hint');
        this.manualDistanceCheckbox = document.getElementById('manual-distance');
        
        this.transportOptions = document.querySelectorAll('.transport-option');
        this.calculateBtn = document.getElementById('calculate-btn');
        
        this.resultSection = document.getElementById('result-section');
        this.routeDisplay = document.getElementById('route-display');
        this.distanceDisplay = document.getElementById('distance-display');
        this.emissionDisplay = document.getElementById('emission-display');
        this.transportDisplay = document.getElementById('transport-display');
    },

    bindEvents: function() {
        this.setupAutocomplete(this.originInput, this.originSuggestions, 'origin');
        this.setupAutocomplete(this.destinationInput, this.destinationSuggestions, 'destination');

        this.transportOptions.forEach(option => {
            option.addEventListener('click', (e) => this.handleSelection(e));
        });

        this.manualDistanceCheckbox.addEventListener('change', (e) => this.toggleManualDistance(e));
        this.calculateBtn.addEventListener('click', () => this.handleCalculation());
        
        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.position-relative')) {
                this.originSuggestions.classList.add('hidden');
                this.destinationSuggestions.classList.add('hidden');
            }
        });
    },

    setupAutocomplete: function(input, list, type) {
        let debounceTimer;
        input.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            const query = e.target.value;
            
            // Clear coords if user modifies text manually
            this.coords[type] = null;

            if (query.length < 3) {
                list.classList.add('hidden');
                return;
            }

            debounceTimer = setTimeout(async () => {
                const results = await window.API.searchCity(query);
                this.renderSuggestions(results, list, input, type);
            }, 500);
        });
    },

    renderSuggestions: function(results, list, input, type) {
        list.innerHTML = '';
        if (results.length === 0) {
            list.classList.add('hidden');
            return;
        }

        results.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item.name;
            li.addEventListener('click', () => {
                input.value = item.name;
                this.coords[type] = { lat: parseFloat(item.lat), lon: parseFloat(item.lon) };
                list.classList.add('hidden');
                this.checkDistanceAutoFill();
            });
            list.appendChild(li);
        });

        list.classList.remove('hidden');
    },

    toggleManualDistance: function(e) {
        const isManual = e.target.checked;
        this.distanceInput.disabled = !isManual;
        if (isManual) {
            this.distanceInput.focus();
            this.distanceHint.textContent = "Insira a distância em km";
        } else {
            this.distanceHint.textContent = "A distância será calculada automaticamente (se possível)";
            this.checkDistanceAutoFill();
        }
    },

    checkDistanceAutoFill: async function() {
        if (!this.manualDistanceCheckbox.checked) {
            const c1 = this.coords.origin;
            const c2 = this.coords.destination;
            
            if (c1 && c2) {
                this.distanceInput.value = 'Calculando...';
                let distance = 0;

                if (this.selectedTransport === 'plane') {
                    distance = window.API.getAirDistance(c1.lat, c1.lon, c2.lat, c2.lon);
                } else if (this.selectedTransport === 'bike') {
                     // Try bike routing, fallback to road
                     distance = await window.API.getRouteDistance(c1.lat, c1.lon, c2.lat, c2.lon, 'bike');
                } else {
                     // Car, Bus, Truck, Train (Train approximated by road or air? Let's use Road/Rail approx or Straight line? OSRM doesn't do train. 
                     // Let's use Haversine * 1.2 for Train approximation or Road distance. Let's use Road for simplicity or Air.
                     // Actually, let's use Road for everything else for now using OSRM car profile.
                     distance = await window.API.getRouteDistance(c1.lat, c1.lon, c2.lat, c2.lon, 'car');
                }

                if (distance > 0) {
                    this.distanceInput.value = distance.toFixed(2);
                } else {
                    this.distanceInput.value = '';
                    this.distanceInput.placeholder = "Não foi possível calcular";
                }
            }
        }
    },

    handleSelection: function(e) {
        this.transportOptions.forEach(opt => opt.classList.remove('active'));
        const selected = e.currentTarget;
        selected.classList.add('active');
        this.selectedTransport = selected.dataset.transport;
        
        this.checkDistanceAutoFill();
    },

    handleCalculation: function() {
        const origin = this.originInput.value;
        const destination = this.destinationInput.value;
        let distance = parseFloat(this.distanceInput.value);

        if (!origin || !destination) {
            alert('Por favor, preencha origem e destino.');
            return;
        }

        if (isNaN(distance) || distance <= 0) {
            alert('Por favor, insira uma distância válida ou aguarde o cálculo automático.');
            return;
        }

        const emission = window.Calculator.calculateEmission(this.selectedTransport, distance);
        this.updateResults(emission, origin, destination, distance);
        this.resultSection.classList.remove('hidden');
        this.resultSection.scrollIntoView({ behavior: 'smooth' });
    },

    updateResults: function(emission, origin, dest, distance) {
        this.emissionDisplay.textContent = window.Calculator.formatEmission(emission);
        this.routeDisplay.textContent = `${origin} ➝ ${dest}`;
        this.distanceDisplay.textContent = `${distance.toFixed(2)} km`;

        const transportNames = {
            'bike': 'Bicicleta',
            'car': 'Carro',
            'bus': 'Ônibus',
            'truck': 'Caminhão',
            'plane': 'Avião',
            'train': 'Trem'
        };
        this.transportDisplay.textContent = transportNames[this.selectedTransport];
    }
};

window.UI = UI;
