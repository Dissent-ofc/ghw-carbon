# 🌱 Green-Cloud Monitor

A **Carbon-Aware Dashboard** for developers and hackers who care about sustainable computing. Monitor your local power grid's carbon intensity in real-time and schedule heavy computational tasks during cleaner energy hours.

![Carbon-Aware Computing](https://img.shields.io/badge/Carbon-Aware-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🎯 Features

- **Real-Time Carbon Intensity Monitoring** - Track the carbon footprint of your local power grid
- **24-Hour Forecast Chart** - Visualize carbon intensity trends throughout the day
- **Smart Scheduling Recommendations** - Get optimal time slots for running heavy tasks
- **Carbon Footprint Calculator** - Estimate CO₂ emissions for your computational workloads
- **Auto-Location Detection** - Automatically detect your region for local data
- **Beautiful Dark Theme UI** - Modern, responsive design optimized for developers

**Enter your location**
   - Use ISO country codes (e.g., `US-CA` for California, `DE` for Germany, `GB` for UK)
   - Or click "Auto-Detect" to find your location automatically

## 📊 How It Works

The dashboard uses carbon intensity data to help you make informed decisions about when to run resource-intensive tasks:

- **Low Intensity (< 200 gCO₂eq/kWh)**: 🟢 Perfect time for heavy tasks
- **Moderate Intensity (200-350 gCO₂eq/kWh)**: 🟡 OK to proceed
- **High Intensity (> 350 gCO₂eq/kWh)**: 🔴 Consider postponing if possible

### What are "Heavy Tasks"?

- 🔨 Compiling large codebases
- 🧪 Running extensive test suites
- 🚀 Building & deploying Docker containers
- 🤖 Training machine learning models
- 📦 Batch data processing jobs
- 🎬 Video encoding/transcoding

## 🔌 API Integration

### Electricity Maps API

This demo uses simulated data. For production use with real data:

1. **Register for an API key** at [Electricity Maps API Portal](https://api-portal.electricitymaps.com/)

2. **Update the API configuration** in `app.js`:
   ```javascript
   async fetchElectricityMapsData(zone) {
       const API_KEY = 'YOUR_API_KEY_HERE';
       const response = await fetch(
           `https://api.electricitymap.org/v3/carbon-intensity/latest?zone=${zone}`,
           { headers: { 'auth-token': API_KEY } }
       );
       return await response.json();
   }
   ```

3. **Replace simulated data** - Update the `loadCarbonData()` method to use real API calls

### Green Software Foundation Carbon SDK

For more advanced carbon calculations, consider integrating the [Green Software Foundation Carbon SDK](https://github.com/Green-Software-Foundation/carbon-aware-sdk):

## 🌍 Supported Regions

The dashboard supports regions from Electricity Maps, including:

- **North America**: US-CA, US-NY, US-TX, CA-ON, CA-BC
- **Europe**: DE, GB, FR, ES, IT, NL, BE, SE, NO, DK, FI
- **Asia**: JP, IN, CN, KR
- **Oceania**: AU-NSW, AU-VIC, NZ
- **And many more!**

Check the [Electricity Maps Zone List](https://github.com/electricitymaps/electricitymaps-contrib/blob/master/config/zones.yaml) for all available zones.

## 💡 Green Computing Tips

1. **⏰ Schedule Heavy Tasks** - Run resource-intensive jobs during low-carbon hours
2. **🌍 Choose Green Regions** - Deploy to cloud regions with cleaner energy sources
3. **⚡ Optimize Code** - Efficient code uses less energy and produces less CO₂
4. **♻️ Use Caching** - Avoid redundant computations to save energy
5. **🔄 Batch Processing** - Combine tasks to minimize startup/shutdown overhead

## 🛠️ Technology Stack

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS Grid and Flexbox
- **Vanilla JavaScript** - No framework dependencies
- **Chart.js** - Beautiful, responsive charts
- **Electricity Maps API** - Real-time carbon intensity data

### Add Your Own Data Sources

Extend the `GreenCloudMonitor` class in `app.js` to integrate additional data sources:

```javascript
async loadAdditionalData() {
    // Add your custom data fetching logic
}
```

## 📚 Resources

- [Electricity Maps](https://www.electricitymaps.com/) - Real-time carbon intensity data
- [Green Software Foundation](https://greensoftware.foundation/) - Principles and best practices
- [Carbon Aware SDK](https://github.com/Green-Software-Foundation/carbon-aware-sdk) - Open-source carbon awareness tools
- [Cloud Carbon Footprint](https://www.cloudcarbonfootprint.org/) - Cloud emissions estimation

## 📄 License

MIT License - feel free to use this project for your own carbon-aware applications!

## 🌟 Acknowledgments

- Data powered by [Electricity Maps](https://www.electricitymaps.com/)
- Inspired by the [Green Software Foundation](https://greensoftware.foundation/)
- Built with 💚 for sustainable computing

**Remember**: Every bit of energy saved contributes to a greener planet! 🌍💚