// Green-Cloud Monitor - Carbon-Aware Dashboard
// Main Application Logic

class GreenCloudMonitor {
    constructor() {
        this.currentZone = 'US-CA';
        this.chart = null;
        this.init();
    }

    init() {
        // Initialize event listeners
        document.getElementById('updateLocation').addEventListener('click', () => this.updateLocation());
        document.getElementById('autoDetect').addEventListener('click', () => this.autoDetectLocation());
        document.getElementById('calculateCarbon').addEventListener('click', () => this.calculateCarbon());
        
        // Load initial data
        this.loadCarbonData();
        
        // Refresh data every 5 minutes
        setInterval(() => this.loadCarbonData(), 5 * 60 * 1000);
    }

    async loadCarbonData() {
        const loadingIndicator = document.getElementById('loadingIndicator');
        const carbonData = document.getElementById('carbonData');
        const errorMessage = document.getElementById('errorMessage');

        loadingIndicator.classList.remove('hidden');
        carbonData.classList.add('hidden');
        errorMessage.classList.add('hidden');

        try {
            // In production, replace with actual API call:
            // const data = await this.fetchElectricityMapsData(this.currentZone);
            
            // For demo purposes, we'll use simulated data
            const data = this.generateSimulatedData();
            
            this.displayCarbonData(data);
            this.updateChart(data.forecast);
            this.generateRecommendations(data.forecast);
            
            loadingIndicator.classList.add('hidden');
            carbonData.classList.remove('hidden');
        } catch (error) {
            loadingIndicator.classList.add('hidden');
            errorMessage.textContent = `Error loading data: ${error.message}`;
            errorMessage.classList.remove('hidden');
        }
    }

    // This would be the actual API call in production
    async fetchElectricityMapsData(zone) {
        // Note: You need to register for an API key at https://api-portal.electricitymaps.com/
        const API_KEY = 'YOUR_API_KEY_HERE';
        const response = await fetch(
            `https://api.electricitymap.org/v3/carbon-intensity/latest?zone=${zone}`,
            {
                headers: {
                    'auth-token': API_KEY
                }
            }
        );
        
        if (!response.ok) {
            throw new Error('Failed to fetch data from Electricity Maps API');
        }
        
        return await response.json();
    }

    generateSimulatedData() {
        // Simulated data for demonstration
        const currentHour = new Date().getHours();
        const baseIntensity = 250;
        
        // Simulate lower carbon intensity during daytime (solar) and at night (less demand)
        const hourlyPattern = [
            0.85, 0.80, 0.75, 0.70, 0.70, 0.75,  // 00:00 - 05:00 (night, low demand)
            0.80, 0.90, 1.00, 1.10, 1.05, 1.00,  // 06:00 - 11:00 (morning peak)
            0.90, 0.85, 0.80, 0.75, 0.70, 0.75,  // 12:00 - 17:00 (solar peak)
            0.85, 1.00, 1.10, 1.05, 0.95, 0.90   // 18:00 - 23:00 (evening peak)
        ];
        
        const currentIntensity = Math.round(baseIntensity * hourlyPattern[currentHour]);
        
        // Generate 24-hour forecast
        const forecast = [];
        for (let i = 0; i < 24; i++) {
            const hour = (currentHour + i) % 24;
            forecast.push({
                datetime: new Date(Date.now() + i * 60 * 60 * 1000).toISOString(),
                carbonIntensity: Math.round(baseIntensity * hourlyPattern[hour] + Math.random() * 20 - 10)
            });
        }
        
        // Calculate renewable percentage (simplified)
        const renewablePercent = Math.max(0, Math.min(100, 100 - (currentIntensity / 5)));
        const fossilPercent = 100 - renewablePercent;
        
        return {
            zone: this.currentZone,
            carbonIntensity: currentIntensity,
            datetime: new Date().toISOString(),
            fossilFuelPercentage: Math.round(fossilPercent),
            renewablePercentage: Math.round(renewablePercent),
            forecast: forecast
        };
    }

    displayCarbonData(data) {
        // Update intensity value
        document.getElementById('intensityValue').textContent = data.carbonIntensity;
        
        // Update status badge
        const statusBadge = document.getElementById('statusBadge');
        let status = 'Unknown';
        let statusClass = '';
        
        if (data.carbonIntensity < 200) {
            status = '🟢 Low - Great time to run tasks!';
            statusClass = 'low';
        } else if (data.carbonIntensity < 350) {
            status = '🟡 Moderate - OK to run tasks';
            statusClass = 'moderate';
        } else {
            status = '🔴 High - Consider postponing heavy tasks';
            statusClass = 'high';
        }
        
        statusBadge.textContent = status;
        statusBadge.className = `status-badge ${statusClass}`;
        
        // Update details
        document.getElementById('zoneValue').textContent = data.zone;
        document.getElementById('updateTime').textContent = new Date(data.datetime).toLocaleString();
        document.getElementById('fossilFuel').textContent = `${data.fossilFuelPercentage}%`;
        document.getElementById('renewable').textContent = `${data.renewablePercentage}%`;
    }

    updateChart(forecast) {
        const ctx = document.getElementById('carbonChart');
        
        if (this.chart) {
            this.chart.destroy();
        }
        
        const labels = forecast.map(f => {
            const date = new Date(f.datetime);
            return date.getHours() + ':00';
        });
        
        const data = forecast.map(f => f.carbonIntensity);
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Carbon Intensity (gCO₂eq/kWh)',
                    data: data,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            color: '#f1f5f9',
                            font: {
                                size: 14
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: '#1e293b',
                        titleColor: '#f1f5f9',
                        bodyColor: '#f1f5f9',
                        borderColor: '#10b981',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#334155'
                        },
                        ticks: {
                            color: '#94a3b8'
                        }
                    },
                    x: {
                        grid: {
                            color: '#334155'
                        },
                        ticks: {
                            color: '#94a3b8'
                        }
                    }
                }
            }
        });
    }

    generateRecommendations(forecast) {
        const recommendationsContainer = document.getElementById('recommendations');
        
        // Find best and worst times
        const sortedForecast = [...forecast].sort((a, b) => a.carbonIntensity - b.carbonIntensity);
        const bestTimes = sortedForecast.slice(0, 3);
        const worstTimes = sortedForecast.slice(-3).reverse();
        
        let html = '<h3 style="color: var(--primary-color); margin-bottom: 15px;">✅ Best Times (Lowest Carbon Intensity)</h3>';
        
        bestTimes.forEach((time, index) => {
            const date = new Date(time.datetime);
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            html += `
                <div class="recommendation-item best">
                    <div class="time-slot">${index + 1}. ${timeStr}</div>
                    <p><strong>Carbon Intensity:</strong> ${time.carbonIntensity} gCO₂eq/kWh</p>
                    <p>🌟 Excellent time for running heavy computational tasks</p>
                </div>
            `;
        });
        
        html += '<h3 style="color: var(--danger-color); margin-top: 25px; margin-bottom: 15px;">⚠️ Times to Avoid (Highest Carbon Intensity)</h3>';
        
        worstTimes.forEach((time, index) => {
            const date = new Date(time.datetime);
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            html += `
                <div class="recommendation-item avoid">
                    <div class="time-slot">${index + 1}. ${timeStr}</div>
                    <p><strong>Carbon Intensity:</strong> ${time.carbonIntensity} gCO₂eq/kWh</p>
                    <p>⚠️ Consider postponing non-urgent tasks during this time</p>
                </div>
            `;
        });
        
        recommendationsContainer.innerHTML = html;
    }

    calculateCarbon() {
        const duration = parseFloat(document.getElementById('duration').value);
        const power = parseFloat(document.getElementById('power').value);
        const resultContainer = document.getElementById('calculatorResult');
        
        // Get current carbon intensity
        const intensityValue = document.getElementById('intensityValue').textContent;
        const carbonIntensity = parseInt(intensityValue) || 250;
        
        // Calculate energy consumption in kWh
        const energyKwh = (power / 1000) * duration;
        
        // Calculate CO2 emissions in grams
        const co2Grams = energyKwh * carbonIntensity;
        const co2Kg = (co2Grams / 1000).toFixed(2);
        
        // Fun comparisons
        const comparisons = [
            { value: 0.001, text: `equivalent to ${(co2Kg / 0.001).toFixed(1)} smartphone charges` },
            { value: 0.411, text: `equivalent to ${(co2Kg / 0.411).toFixed(2)} km driven in an average car` },
            { value: 0.9, text: `equivalent to ${(co2Kg / 0.9).toFixed(2)} hours of Netflix streaming` },
            { value: 6.0, text: `equivalent to ${(co2Kg / 6.0).toFixed(3)} tree seedlings grown for 10 years` }
        ];
        
        const comparison = comparisons.find(c => co2Kg / c.value < 100) || comparisons[comparisons.length - 1];
        
        document.getElementById('co2Result').textContent = `${co2Kg} kg CO₂`;
        document.getElementById('comparison').textContent = comparison.text;
        resultContainer.classList.remove('hidden');
    }

    async updateLocation() {
        const locationInput = document.getElementById('location').value.trim();
        if (locationInput) {
            this.currentZone = locationInput;
            await this.loadCarbonData();
        }
    }

    async autoDetectLocation() {
        try {
            // Use IP-based geolocation (simplified)
            const response = await fetch('https://ipapi.co/json/');
            const data = await response.json();
            
            // Map country codes to Electricity Maps zones
            const countryToZone = {
                'US': 'US-CA',  // Default to California, could be more specific
                'GB': 'GB',
                'DE': 'DE',
                'FR': 'FR',
                'ES': 'ES',
                'IT': 'IT',
                'NL': 'NL',
                'BE': 'BE',
                'SE': 'SE',
                'NO': 'NO',
                'DK': 'DK',
                'FI': 'FI',
                'PL': 'PL',
                'CZ': 'CZ',
                'AT': 'AT',
                'CH': 'CH',
                'CA': 'CA-ON',  // Default to Ontario
                'AU': 'AU-NSW', // Default to New South Wales
                'JP': 'JP',
                'IN': 'IN',
                'CN': 'CN',
                'BR': 'BR'
            };
            
            const zone = countryToZone[data.country_code] || data.country_code;
            document.getElementById('location').value = zone;
            this.currentZone = zone;
            await this.loadCarbonData();
        } catch (error) {
            alert('Could not auto-detect location. Please enter manually.');
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new GreenCloudMonitor();
});

// Export for use in other modules if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GreenCloudMonitor;
}
