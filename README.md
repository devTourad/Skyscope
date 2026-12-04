<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 5fb842ca73aa79a0e3a7ad16307d62a95e497691
# SkyScope

Tableau de bord **météo + qualité de l'air** avec carte radar interactive, comparateur multi-villes et alertes de seuil AQI.

---

## Fonctionnalités

- Météo temps réel (température, ressenti, humidité, vent, pression, visibilité, lever/coucher)
- Prévisions horaires + 5 jours (Recharts)
- AQI 5 niveaux + polluants (PM2.5, PM10, O₃, NO₂, SO₂, CO)
- Carte radar interactive (MapLibre GL)
- Recherche de villes + favoris + géolocalisation
- Thèmes clair/sombre/système, unités configurables
- **Comparateur multi-villes** (`/compare`) — 4 villes en parallèle, 10 métriques, histogramme Recharts
- **Alertes AQI** — seuils configurables (AQI 1-5 + PM2.5 µg/m³), bannière d'alerte, persistance `localStorage`
- **Mode Trajet** (`/journey`) — météo échelonnée le long d'un itinéraire routier (OpenRouteService)
- Interface traduite en français

---

## Stack

| Couche | Technologies |
|---|---|
| Framework | React 18, TypeScript, Vite |
| Data | TanStack React Query (dont `useQueries` pour le comparateur) |
| Routing | React Router v6 |
| UI | Tailwind CSS, Radix UI, Lucide |
| Dataviz | MapLibre GL, Recharts |
| API | OpenWeatherMap (Current, Forecast, Air Pollution, Geocoding), OpenRouteService |

---

## Démarrage

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer la clé OpenWeather (gratuite sur https://home.openweathermap.org/api_keys)
cp .env.example .env
#   puis éditer .env et remplacer la valeur de VITE_OPENWEATHER_API_KEY

# 3. Lancer en dev
npm run dev
# → http://localhost:5173 (ou port libre suivant)

# 4. Build production
npm run build
npm run preview
```

> ⚠ Les clés OpenWeather fraîchement créées peuvent mettre **jusqu'à 2 h** à s'activer, même quand leur dashboard indique « Active ».

---

## Structure

```
src/
├── api/                           # Wrapper OpenWeather / OpenRouteService + types
├── components/
│   ├── aqi-alert-banner.tsx
│   ├── settings-dialog.tsx
│   └── ...
├── hooks/
│   ├── use-aqi-alerts.ts
│   └── ...
├── pages/
│   ├── compare-cities.tsx         # /compare
│   ├── journey.tsx                # /journey
│   ├── weather-dashboard.tsx
│   └── city-page.tsx
└── App.tsx
```

---

## Licence

Publié sous licence MIT. Voir [`LICENSE`](LICENSE).
<<<<<<< HEAD
=======
>>>>>>> 662a71cb1df1fa0d74f786f27019d27490b2355f
=======
>>>>>>> 5fb842ca73aa79a0e3a7ad16307d62a95e497691
# Skyscope
