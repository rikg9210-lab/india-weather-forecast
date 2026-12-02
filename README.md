# India Weather Forecast — Final Year CSE Project

A responsive browser-based weather application for locations across India. It displays current conditions and the next day's forecast. It runs as a static website, so users can open the deployed URL on another phone, tablet, or computer browser.

## Features

- Search Indian states and union territories, then select a district.
- Search cities, towns and villages by name; add district/state to disambiguate common village names.
- Current temperature, feels-like temperature, humidity, wind and weather condition.
- Tomorrow's high/low temperature, condition, rain probability, wind and UV index.
- Responsive layout for mobile, tablet and desktop.
- No API key required for the default public APIs.

## APIs and data sources

1. **Weather and geocoding:** [Open-Meteo](https://open-meteo.com/). Forecast requests use coordinates returned by Open-Meteo Geocoding. Free API use is subject to Open-Meteo's current terms and attribution requirements; check the terms before public/commercial deployment.
2. **Administrative hierarchy:** [India LGD Index API](https://india-lgd-index-api.vercel.app/) — a community-maintained mirror of Government of India's Local Government Directory data. The official source is [LGD](https://lgdirectory.gov.in/) and the dataset is listed on [data.gov.in](https://data.gov.in/catalog/local-government-directory-lgd).

The district/state selector depends on the community API's response format and uptime. Place search works independently using Open-Meteo geocoding. For a production/academic submission, download the latest official LGD state, district and village datasets and host a local JSON copy rather than depending on a third-party mirror. Village-name matches may need the district/state in the search query. Weather forecasts are model estimates, not official warnings.

## Run locally

No build step or package installation is needed.

- Extract the ZIP.
- Open a terminal in this folder.
- Start a local static server, for example:

  ```bash
  python -m http.server 5500
  ```

- Open `http://localhost:5500` in your browser.

You can also open `index.html` directly, but a local server is recommended.

## Publish so it works on other phones

### GitHub Pages
1. Create a GitHub repository and upload `index.html`, `style.css`, `app.js`, and `README.md`.
2. In the repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Wait for the published `https://<username>.github.io/<repository>/` URL.
5. Open that URL on any phone browser. No localhost address is needed.

### Netlify
1. Sign in to Netlify and choose **Add new site → Deploy manually**.
2. Drag the extracted project folder into the deploy area.
3. Use the generated HTTPS URL on any phone browser.

## Suggested final-year project title

**“India Weather Forecasting and Location Intelligence Web Application Using Open Weather APIs”**

## Suggested modules for your report/viva

- User interface and responsive design
- Indian administrative location discovery
- Geocoding and coordinate resolution
- Live weather data integration
- Next-day forecast presentation
- Error handling and API availability
- Deployment and cross-device browser access

## Future enhancements

- Use official IMD warnings/nowcasts for severe-weather alerts.
- Add map view, saved places, multilingual UI and PWA/offline shell.
- Host official LGD village data locally and provide exact village-code lookup.
- Add forecast history, charts and a backend cache/rate limiter if usage grows.
