// Example integration with Green Software Foundation Carbon Aware SDK
// This file demonstrates how to integrate the Carbon Aware SDK for more advanced features

/*
Installation:
npm install @greensoftware/carbon-aware-sdk

Documentation:
https://github.com/Green-Software-Foundation/carbon-aware-sdk
*/

class CarbonAwareSDKIntegration {
    constructor() {
        this.sdkEndpoint = 'http://localhost:5073'; // Default Carbon Aware SDK endpoint
    }

    /**
     * Get emissions forecasts for a specific location
     * @param {string} location - Location code (e.g., 'eastus', 'westus')
     * @param {Date} startTime - Start time for forecast
     * @param {Date} endTime - End time for forecast
     */
    async getEmissionsForecast(location, startTime, endTime) {
        try {
            const params = new URLSearchParams({
                location: location,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString()
            });

            const response = await fetch(
                `${this.sdkEndpoint}/emissions/forecasts/current?${params}`
            );

            if (!response.ok) {
                throw new Error('Failed to fetch emissions forecast');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching emissions forecast:', error);
            throw error;
        }
    }

    /**
     * Get the best time window to execute a task based on carbon intensity
     * @param {string} location - Location code
     * @param {number} durationMinutes - Task duration in minutes
     */
    async getBestExecutionTime(location, durationMinutes) {
        try {
            const now = new Date();
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);

            const params = new URLSearchParams({
                location: location,
                startTime: now.toISOString(),
                endTime: tomorrow.toISOString(),
                windowSize: durationMinutes
            });

            const response = await fetch(
                `${this.sdkEndpoint}/emissions/forecasts/batch?${params}`
            );

            if (!response.ok) {
                throw new Error('Failed to fetch best execution time');
            }

            const data = await response.json();
            
            // Find the time window with lowest emissions
            const bestWindow = data.reduce((best, current) => {
                return current.rating < best.rating ? current : best;
            });

            return bestWindow;
        } catch (error) {
            console.error('Error finding best execution time:', error);
            throw error;
        }
    }

    /**
     * Get emissions data for multiple Azure regions
     * @param {Array<string>} regions - Array of Azure region codes
     */
    async compareRegions(regions) {
        try {
            const promises = regions.map(region => 
                this.getEmissionsForecast(region, new Date(), new Date(Date.now() + 24 * 60 * 60 * 1000))
            );

            const results = await Promise.all(promises);
            
            // Calculate average intensity for each region
            return results.map((result, index) => ({
                region: regions[index],
                avgIntensity: result.reduce((sum, point) => sum + point.value, 0) / result.length,
                data: result
            })).sort((a, b) => a.avgIntensity - b.avgIntensity);
        } catch (error) {
            console.error('Error comparing regions:', error);
            throw error;
        }
    }

    /**
     * Schedule a task to run at the optimal time
     * @param {string} location - Location code
     * @param {Function} task - Task to execute
     * @param {number} durationMinutes - Estimated task duration
     */
    async scheduleOptimalTask(location, task, durationMinutes = 60) {
        try {
            const bestTime = await this.getBestExecutionTime(location, durationMinutes);
            const executionTime = new Date(bestTime.startTime);
            const now = new Date();

            const delayMs = executionTime.getTime() - now.getTime();

            if (delayMs > 0) {
                console.log(`Task scheduled for ${executionTime.toLocaleString()}`);
                console.log(`Estimated CO₂ savings: ${bestTime.rating} gCO₂eq/kWh`);
                
                setTimeout(() => {
                    console.log('Executing task at optimal time...');
                    task();
                }, delayMs);

                return {
                    scheduled: true,
                    executionTime: executionTime,
                    estimatedSavings: bestTime.rating
                };
            } else {
                console.log('Best time is now, executing immediately...');
                task();
                return {
                    scheduled: false,
                    immediate: true
                };
            }
        } catch (error) {
            console.error('Error scheduling task:', error);
            throw error;
        }
    }
}

// Example usage:
/*
const sdk = new CarbonAwareSDKIntegration();

// Get forecast for a location
sdk.getEmissionsForecast('eastus', new Date(), new Date(Date.now() + 24 * 60 * 60 * 1000))
    .then(forecast => console.log('Forecast:', forecast));

// Find best execution time
sdk.getBestExecutionTime('eastus', 120)
    .then(bestTime => console.log('Best time:', bestTime));

// Compare multiple regions
sdk.compareRegions(['eastus', 'westus', 'northeurope', 'westeurope'])
    .then(comparison => console.log('Region comparison:', comparison));

// Schedule a task
sdk.scheduleOptimalTask('eastus', () => {
    console.log('Running heavy computational task...');
    // Your heavy task here
}, 60);
*/

// Cloud Provider Region Mappings
const CLOUD_REGIONS = {
    azure: {
        'eastus': 'East US',
        'westus': 'West US',
        'northeurope': 'North Europe',
        'westeurope': 'West Europe',
        'uksouth': 'UK South',
        'japaneast': 'Japan East',
        'australiaeast': 'Australia East'
    },
    aws: {
        'us-east-1': 'US East (N. Virginia)',
        'us-west-2': 'US West (Oregon)',
        'eu-west-1': 'Europe (Ireland)',
        'eu-central-1': 'Europe (Frankfurt)',
        'ap-southeast-1': 'Asia Pacific (Singapore)',
        'ap-northeast-1': 'Asia Pacific (Tokyo)'
    },
    gcp: {
        'us-central1': 'Iowa',
        'us-west1': 'Oregon',
        'europe-west1': 'Belgium',
        'europe-north1': 'Finland',
        'asia-northeast1': 'Tokyo',
        'australia-southeast1': 'Sydney'
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CarbonAwareSDKIntegration, CLOUD_REGIONS };
}
