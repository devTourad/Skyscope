# SkyScope — Dossier de réutilisation logicielle

> **Projet** : SkyScope — tableau de bord météo + qualité de l'air
> **Auteur** : TP de réutilisation logicielle
> **Date** : décembre 2026

---

## 1. Sujet du TP

> « Concevoir et développer une application informatique faisant appel à des biens logiciels réutilisables (composants, bibliothèques, modules, services, etc.). Vous êtes libres de choisir le domaine et le type d'application, à condition d'**identifier les biens logiciels utilisés** et de **justifier leur réutilisation**. »

SkyScope illustre ce principe à **deux niveaux** de granularité :

1. **Réutilisation de bibliothèques** tierces (React, TanStack Query, MapLibre, Recharts, Radix, Tailwind, …).
2. **Réutilisation de services externes** via API (OpenWeather Current + Forecast + Air Pollution + Geocoding, OpenRouteService Directions).

Les fonctionnalités de SkyScope (dashboard temps réel, comparateur multi-villes, alertes AQI, mode trajet) **recomposent** ces biens réutilisés, elles ne réécrivent pas une solution complète.

---

## 2. Inventaire des biens réutilisés

### 2.1 Bibliothèques (réutilisation « boîte noire ») — extraites de `package.json`

| Bibliothèque | Catégorie | Rôle |
|---|---|---|
| `react` ^18.3 | Framework UI | Rendu déclaratif, hooks |
| `react-dom` ^18.3 | Rendu | Montage DOM |
| `react-router-dom` ^6.27 | Routing | Navigation `/`, `/city/:name`, `/compare`, `/journey`, pages légales |
| `@tanstack/react-query` ^5.59 | Cache / data layer | Déduplication des appels OpenWeather, `useQueries` pour le comparateur |
| `@tanstack/react-query-devtools` | Dev tools | Introspection du cache en dev |
| `maplibre-gl` ^5.24 | Cartographie WebGL | Carte radar (couches OpenWeather) |
| `recharts` ^2.13 | Visualisation | Graphiques (température horaire, comparateur multi-villes) |
| `tailwindcss` ^3.4 | CSS utilitaire | Design system (toutes les classes) |
| `tailwindcss-animate` ^1.0 | Animations | Transitions UI |
| `tailwind-merge` ^2.5 | Utilitaire | Fusion classes conditionnelles sans conflit |
| `@radix-ui/react-dialog` | Composants UI accessibles | Settings dialog |
| `@radix-ui/react-dropdown-menu` | Composants UI | Menus |
| `@radix-ui/react-scroll-area` | Composants UI | Scroll personnalisé |
| `@radix-ui/react-separator` | Composants UI | Séparateurs |
| `@radix-ui/react-slot` | Composants UI | Composition `asChild` |
| `@radix-ui/react-switch` | Composants UI | Toggles |
| `@radix-ui/react-tooltip` | Composants UI | Infobulles |
| `@radix-ui/react-icons` | Icônes | Set Radix |
| `lucide-react` ^0.454 | Icônes | Set Lucide (toutes les icônes SkyScope) |
| `class-variance-authority` | Utilitaire | Variantes de styles typées |
| `clsx` | Utilitaire | Concatenation de classes conditionnelles |
| `cmdk` | Composant | Command palette |
| `date-fns` ^4.1 | Dates | Formatage horaires / forecast |
| `next-themes` ^0.3 | Thèmes | Détection prefers-color-scheme + persistance |
| `sonner` ^1.5 | Notifications | Toasts |

Soit **~25 bibliothèques réutilisées sans réécriture**, verrouillées par `package-lock.json`.

### 2.2 Outillage (chaîne de build réutilisée)

| Outil | Rôle |
|---|---|
| Vite ^5.4 | Serveur dev + bundler |
| TypeScript ~5.6 | Typage statique |
| ESLint ^9 + plugins React | Lint |
| PostCSS + autoprefixer | Pipeline CSS |

### 2.3 Services externes réutilisés (API tierces)

| Service | Endpoint utilisé | Besoin couvert |
|---|---|---|
| OpenWeather Current Weather | `/data/2.5/weather` | Température, vent, humidité, pression |
| OpenWeather 5-day Forecast | `/data/2.5/forecast` | Prévisions 3h sur 5 jours |
| OpenWeather Air Pollution | `/data/2.5/air_pollution` | AQI + polluants (PM2.5, PM10, O₃, NO₂, SO₂, CO) |
| OpenWeather Geocoding | `/geo/1.0/direct` + `/reverse` | Recherche de ville, reverse geocoding |
| **OpenRouteService Directions** | `/v2/directions/driving-car/geojson` | Itinéraire routier (polyline GeoJSON + distance + durée) pour le mode Trajet |

Les APIs natives du navigateur sont aussi « réutilisées » plutôt que redéveloppées :

| API navigateur | Utilisation |
|---|---|
| `navigator.share` | Partage natif sur mobile (fallback clipboard) |
| `navigator.clipboard.writeText` | Copier le lien d'une ville en desktop |
| `window.localStorage` | Persistance des favoris, seuils d'alerte, préférences d'unités |
| `navigator.geolocation` | Détection automatique de la position |

---

## 3. Justification de la réutilisation (critères de Krueger)

Krueger (1992) propose 4 critères pour évaluer un bien réutilisable. Application à SkyScope :

### 3.1 Abstraction
Chaque bibliothèque offre une **interface stable** (hooks React, composants Radix, `useQuery`) qui masque les détails internes. Exemple : `useQuery({ queryKey, queryFn })` cache le polling, la déduplication, l'invalidation.

### 3.2 Sélection
Le choix s'est fait sur la base de critères explicites : **licence permissive** (MIT / Apache-2.0), stack moderne, activité du dépôt, qualité du typage TypeScript, communauté active.

### 3.3 Spécialisation
Les biens sont **spécialisés par composition** et non par forking : les hooks TanStack Query sont paramétrés avec les signatures des endpoints OpenWeather, les composants Radix sont habillés via Tailwind + CVA, MapLibre reçoit ses tuiles depuis la configuration OpenWeather.

### 3.4 Intégration
Chaque bien s'intègre via un **point d'extension documenté** :
- Nouveaux hooks ↔ pattern `useLocalStorage` maison.
- Nouvelle page ↔ convention `pages/*.tsx` + `lazy(() => import(...))` dans `App.tsx`.
- Comparateur ↔ `useQueries` de TanStack Query (pattern parallèle natif).
- Alerte AQI ↔ composant Alert Radix + icônes Lucide.
- Mode Trajet ↔ wrapper `MapRoute` MapLibre + `useMutation` TanStack Query.

---

## 4. Fonctionnalités principales

### 4.1 Dashboard météo temps réel

- **Fichier** : `src/pages/weather-dashboard.tsx`
- **Biens réutilisés** : `useQuery` (cache + revalidation), MapLibre GL (radar), Recharts (température horaire), Radix UI, Lucide, `navigator.geolocation`.
- **Valeur** : météo temps réel, prévisions 5 jours, AQI 5 niveaux + polluants, favoris persistés.

### 4.2 Comparateur multi-villes (`/compare`)

- **Fichier** : `src/pages/compare-cities.tsx` (~230 lignes).
- **Biens mobilisés** : `useQueries` (TanStack Query, requêtes parallèles), `weatherAPI`, Recharts (`BarChart`), Radix UI (`Button`), Lucide.
- **Valeur** : jusqu'à 4 villes en parallèle, table de 10 métriques, histogramme Recharts (température / humidité / PM2.5).

### 4.3 Alertes de seuil AQI

- **Fichiers** : `src/hooks/use-aqi-alerts.ts` (~45 lignes), `src/components/aqi-alert-banner.tsx` (~45 lignes), patch de `settings-dialog.tsx`.
- **Biens mobilisés** : `useLocalStorage` (persistance), Radix dialog, Lucide (`BellRing`, `AlertTriangle`), Tailwind.
- **Valeur** : seuil configurable sur l'AQI (1–5) et sur PM2.5 (µg/m³), bannière visible au-dessus du dashboard quand le seuil est dépassé, persistance en `localStorage`.

### 4.4 Partage d'URL de ville (`/city/:name`)

- **Fichier** : `src/pages/city-page.tsx`.
- **Biens mobilisés** : **API navigateur** `navigator.share` (Web Share API, natif mobile) avec fallback `navigator.clipboard.writeText` (desktop), lib **sonner** (toasts), icône Lucide `Share2`.
- **Valeur** : un bouton « Partager » qui copie ou envoie l'URL profonde `/city/Paris?lat=48.85&lon=2.35`.

### 4.5 Mode Trajet (`/journey`)

- **Fichiers** : `src/api/routing.ts` (~65 lignes, wrapper ORS), `src/pages/journey.tsx` (~230 lignes).
- **Biens mobilisés** :
  - **OpenRouteService Directions API** (`/v2/directions/driving-car/geojson`) — calcul d'itinéraire routier → polyline GeoJSON + distance + durée.
  - **MapLibre GL** via le wrapper `MapRoute` — tracé du polyline sur la carte.
  - **TanStack Query** `useMutation` (calcul d'itinéraire) + `useQueries` (6 appels météo parallèles pour les waypoints).
  - `weatherAPI`, `useLocationSearch` (autocomplete départ/arrivée).
- **Valeur** : l'utilisateur entre une ville de départ et d'arrivée → l'app calcule l'itinéraire, l'échantillonne en 6 points, affiche la météo à chaque étape sur une carte interactive.

---

## 5. Bilan quantitatif de la réutilisation

| Catégorie | LOC écrites (SkyScope) | LOC réutilisées |
|---|---|---|
| Features applicatives (dashboard, comparateur, alertes, partage, trajet) | ~2 000 | 0 |
| Bibliothèques (node_modules) | 0 | **~2850 modules** (build Vite) |
| Services externes | 0 | **5 endpoints** (4 OpenWeather + 1 OpenRouteService) |

Sans réutilisation, implémenter l'équivalent (dashboard météo + AQI + carte radar + prévisions + favoris + thème + a11y Radix + cache réseau typé + routing routier) représenterait un effort estimé à **plusieurs années-personnes**. SkyScope atteint un résultat équivalent **en quelques heures** grâce à la composition de biens.

---

## 6. Architecture d'intégration

```
┌─────────────────────────────────────────────────────────────┐
│                        SkyScope                              │
│  ┌──────────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ │
│  │ Dashboard    │ │ /compare  │ │ /journey  │ │ AQI alert │ │
│  └──────┬───────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ │
│         │               │             │             │       │
│         ▼               ▼             ▼             ▼       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ weatherAPI | routingAPI | useQuery | useFavorites... │   │
│  └───────┬──────────────────┬──────────────────┬────────┘   │
│          │                  │                  │             │
│          ▼                  ▼                  ▼             │
│  ┌───────────────┐ ┌─────────────┐ ┌──────────────────────┐ │
│  │ React 18 + TS │ │ TanStack    │ │ Tailwind + Radix +   │ │
│  │ + Vite        │ │ Query, Rtr  │ │ Recharts + MapLibre  │ │
│  └───────┬───────┘ └──────┬──────┘ └──────────┬───────────┘ │
│          │                │                   │             │
│          └────────────────┴───────────────────┘             │
│                           │                                 │
│                           ▼                                 │
│         ┌─────────────────────────────────────┐             │
│         │  OpenWeather API | OpenRouteService │             │
│         └─────────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────┘
```

---

## 7. Démonstration (parcours)

1. `npm install` puis `npm run dev` → ouvrir `http://localhost:5173`.
2. Accepter la géolocalisation → dashboard temps réel (météo + carte + AQI).
3. **Alertes AQI** : ⚙ → « Alertes qualité d'air » → abaisser le seuil PM2.5 à `0` → une bannière rouge apparaît sur le dashboard.
4. **Comparateur** : cliquer « Comparer » dans le header → ajouter 2–4 villes → observer la table 10 métriques + histogramme Recharts.
5. **Partage** : cliquer une ville des favoris → bouton « Partager » → le lien `/city/…` est copié (presse-papiers desktop ou feuille de partage native sur mobile).
6. **Trajet** : cliquer « Trajet » dans le header → saisir Paris + Marseille → « Calculer » → carte avec polyline bleue + 6 cartes météo le long de la route.
7. Toutes les préférences (unités, thème, seuil d'alerte, favoris) persistent en `localStorage`.

---

## 8. Licence

SkyScope est publié sous licence **MIT** (voir `LICENSE`). Les bibliothèques réutilisées sont elles aussi sous licences permissives (MIT / Apache-2.0 / ISC) compatibles avec une redistribution libre. Les services externes (OpenWeather, OpenRouteService) nécessitent une clé gratuite et sont régis par leurs propres CGU.

---

## 9. Conclusion

SkyScope **répond directement à l'énoncé du TP** :

- ✅ **Biens identifiés** : ~25 bibliothèques + 5 endpoints de service externe (cf. § 2).
- ✅ **Réutilisation justifiée** : critères de Krueger (abstraction, sélection, spécialisation, intégration) — cf. § 3.
- ✅ **Valeur ajoutée** : dashboard temps réel, comparateur multi-villes, alertes AQI, mode trajet — composés à partir des biens réutilisés (cf. § 4).
- ✅ **Mesurable** : plusieurs milliers de modules réutilisés, services externes composés sans redéveloppement — cf. § 5.
- ✅ **Licenciée proprement** : MIT — cf. § 8.
