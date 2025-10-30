# Weather Report App 🌤️

A beautiful, modern weather application built with Next.js, React, TypeScript, and Tailwind CSS. Get real-time weather information for any city worldwide.

![Weather App](https://img.shields.io/badge/Next.js-16.0-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38bdf8?style=flat-square&logo=tailwind-css)

## Features ✨

- 🔍 **City Search** - Search for weather in any city worldwide
- 🌡️ **Current Weather** - Real-time temperature, conditions, humidity, wind speed, and more
- 📅 **5-Day Forecast** - Extended weather predictions
- 🔄 **Unit Toggle** - Switch between Celsius and Fahrenheit
- 📱 **Responsive Design** - Beautiful UI that works on all devices
- 🎨 **Modern UI** - Clean design with smooth animations and gradients

## Getting Started 🚀

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd weather-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up your API key (Optional but recommended):**
   
   The app works in demo mode with sample data, but for real weather data:
   
   - Get a free API key from [OpenWeatherMap](https://openweathermap.org/api)
   - Sign up for a free account
   - Copy your API key
   - Create/edit `.env.local` file in the root directory:
     ```
     OPENWEATHER_API_KEY=your_api_key_here
     ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage 💡

1. Enter a city name in the search bar
2. Click "Search" or press Enter
3. View current weather conditions and 5-day forecast
4. Toggle between Celsius and Fahrenheit using the temperature unit button
5. Search for different cities to compare weather

## Demo Mode 🎭

The app includes a demo mode with sample weather data, so you can test it immediately without an API key. When running in demo mode, you'll see a yellow notice banner at the top of the weather display.

## Tech Stack 🛠️

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **API:** OpenWeatherMap API
- **Deployment Ready:** Vercel, Netlify, or any Node.js hosting

## Project Structure 📁

```
weather-app/
├── app/
│   ├── api/
│   │   └── weather/
│   │       └── route.ts      # Weather API endpoint
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Main weather page
│   └── globals.css           # Global styles
├── public/                   # Static assets
├── .env.local               # Environment variables (create this)
├── next.config.ts           # Next.js configuration
├── tailwind.config.ts       # Tailwind configuration
└── package.json             # Dependencies
```

## Building for Production 🏗️

```bash
npm run build
npm start
```

## Environment Variables 🔐

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENWEATHER_API_KEY` | Your OpenWeatherMap API key | No (demo mode available) |

## API Information 🌐

This app uses the [OpenWeatherMap API](https://openweathermap.org/api):
- **Free Tier:** 1,000 API calls/day
- **Data:** Current weather + 5-day forecast
- **Coverage:** 200,000+ cities worldwide

## Features in Detail 📋

### Current Weather Display
- City name and country
- Current temperature
- "Feels like" temperature
- Weather condition with icon
- Humidity percentage
- Wind speed
- Atmospheric pressure

### 5-Day Forecast
- Daily temperature predictions
- Weather conditions
- Visual weather icons
- Easy-to-read date format

### User Experience
- Smooth animations and transitions
- Loading states
- Error handling with helpful messages
- Responsive design for mobile, tablet, and desktop
- Clean, modern interface

## Troubleshooting 🔧

**Issue:** "Failed to fetch weather data"
- **Solution:** Check your API key in `.env.local` or use demo mode

**Issue:** "City not found"
- **Solution:** Try different spelling or include country code (e.g., "London,UK")

**Issue:** API rate limit exceeded
- **Solution:** Free tier has 1,000 calls/day. Wait or upgrade your plan

## Contributing 🤝

Feel free to fork this project and submit pull requests for any improvements!

## License 📄

This project is open source and available under the MIT License.

## Acknowledgments 🙏

- Weather data provided by [OpenWeatherMap](https://openweathermap.org/)
- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

---

**Enjoy checking the weather! ☀️🌧️⛈️❄️**
