import { useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
	Bar,
	BarChart,
	CartesianGrid,
	Legend,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { ArrowLeft, GitCompare, Plus, X } from "lucide-react";
import { weatherAPI } from "@/api/weather";
import type {
	AirPollutionData,
	Coordinates,
	GeocodingResponse,
	WeatherData,
} from "@/api/types";
import { useFavorites, type FavoriteCity } from "@/hooks/use-favorite";
import { useLocationSearch } from "@/hooks/use-weather";
import { AQI_LEVEL_LABEL } from "@/hooks/use-aqi-alerts";
import { Button } from "@/components/ui/button";

const MAX_CITIES = 4;

interface CompareRow {
	id: string;
	name: string;
	country: string;
	coords: Coordinates;
	weather?: WeatherData | null;
	air?: AirPollutionData | null;
	loading: boolean;
	error: boolean;
}

export function CompareCitiesPage() {
	const { favorites } = useFavorites();
	const [selected, setSelected] = useState<FavoriteCity[]>(() =>
		favorites.slice(0, Math.min(2, favorites.length)),
	);
	const [search, setSearch] = useState("");
	const searchQuery = useLocationSearch(search);

	// Fetch weather + AQI for each selected city in parallel via React Query.
	const weatherQueries = useQueries({
		queries: selected.map((c) => ({
			queryKey: ["compare-weather", c.lat, c.lon],
			queryFn: () => weatherAPI.getCurrentWeather({ lat: c.lat, lon: c.lon }),
			staleTime: 5 * 60 * 1000,
		})),
	});
	const airQueries = useQueries({
		queries: selected.map((c) => ({
			queryKey: ["compare-air", c.lat, c.lon],
			queryFn: () => weatherAPI.getAirPollution({ lat: c.lat, lon: c.lon }),
			staleTime: 5 * 60 * 1000,
		})),
	});

	const rows: CompareRow[] = selected.map((c, i) => ({
		id: c.id,
		name: c.name,
		country: c.country,
		coords: { lat: c.lat, lon: c.lon },
		weather: weatherQueries[i]?.data ?? null,
		air: airQueries[i]?.data ?? null,
		loading: Boolean(weatherQueries[i]?.isLoading || airQueries[i]?.isLoading),
		error: Boolean(weatherQueries[i]?.error || airQueries[i]?.error),
	}));

	const addCity = (g: GeocodingResponse) => {
		const id = `${g.lat.toFixed(4)}-${g.lon.toFixed(4)}`;
		if (selected.length >= MAX_CITIES) return;
		if (selected.some((c) => c.id === id)) return;
		setSelected((prev) => [
			...prev,
			{
				id,
				name: g.name,
				country: g.country,
				state: g.state,
				lat: g.lat,
				lon: g.lon,
				addedAt: Date.now(),
			},
		]);
		setSearch("");
	};

	const addFavorite = (fav: FavoriteCity) => {
		if (selected.length >= MAX_CITIES) return;
		if (selected.some((c) => c.id === fav.id)) return;
		setSelected((prev) => [...prev, fav]);
	};

	const removeCity = (id: string) => {
		setSelected((prev) => prev.filter((c) => c.id !== id));
	};

	const chartData = useMemo(
		() =>
			rows
				.filter((r) => r.weather && r.air)
				.map((r) => ({
					city: r.name,
					"Temp (°C)": Math.round(r.weather!.main.temp),
					"Humidité (%)": r.weather!.main.humidity,
					"PM2.5 (µg/m³)": Number(r.air!.list[0].components.pm2_5.toFixed(1)),
				})),
		[rows],
	);

	const availableFavorites = favorites.filter(
		(f) => !selected.some((s) => s.id === f.id),
	);

	return (
		<div className="space-y-6 min-w-0">
			<div className="flex items-center justify-between gap-3 border-b border-border/80 pb-3">
				<div className="flex items-center gap-2 min-w-0">
					<Link to="/" className="shrink-0">
						<Button variant="outline" size="sm" className="h-8 w-8 p-0 rounded-md" aria-label="Retour">
							<ArrowLeft className="size-3.5" />
						</Button>
					</Link>
					<GitCompare className="size-4 text-muted-foreground shrink-0" />
					<div className="min-w-0">
						<h1 className="text-sm font-semibold text-foreground truncate">
							Comparateur multi-villes
						</h1>
						<p className="font-mono text-[11px] text-muted-foreground truncate">
							Jusqu'à {MAX_CITIES} villes · météo + AQI en parallèle
						</p>
					</div>
				</div>
				<span className="font-mono text-[11px] text-muted-foreground shrink-0">
					{selected.length}/{MAX_CITIES}
				</span>
			</div>

			{/* Add city — search */}
			<div className="space-y-2">
				<label className="text-xs font-medium text-foreground">Ajouter une ville</label>
				<div className="relative">
					<input
						type="text"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Nom d'une ville (min. 3 caractères)"
						disabled={selected.length >= MAX_CITIES}
						className="w-full text-xs px-3 py-2 rounded-md border border-border bg-background text-foreground font-mono disabled:opacity-50"
					/>
					{search.trim().length >= 3 && searchQuery.data && searchQuery.data.length > 0 && (
						<ul className="absolute z-20 mt-1 w-full max-h-60 overflow-auto rounded-md border border-border bg-popover shadow-lg">
							{searchQuery.data.map((g, i) => (
								<li key={`${g.lat}-${g.lon}-${i}`}>
									<button
										type="button"
										onClick={() => addCity(g)}
										className="w-full text-left px-3 py-2 text-xs font-mono hover:bg-muted flex items-center justify-between gap-2"
									>
										<span>
											{g.name}
											{g.state ? `, ${g.state}` : ""} — {g.country}
										</span>
										<Plus className="size-3 text-muted-foreground shrink-0" />
									</button>
								</li>
							))}
						</ul>
					)}
				</div>

				{availableFavorites.length > 0 && selected.length < MAX_CITIES && (
					<div className="flex flex-wrap items-center gap-2 pt-1">
						<span className="text-[11px] text-muted-foreground font-mono">Depuis vos favoris :</span>
						{availableFavorites.map((f) => (
							<button
								key={f.id}
								type="button"
								onClick={() => addFavorite(f)}
								className="text-[11px] font-mono px-2 py-1 rounded-md border border-border bg-muted/40 hover:bg-muted text-foreground inline-flex items-center gap-1"
							>
								<Plus className="size-3" />
								{f.name}
							</button>
						))}
					</div>
				)}
			</div>

			{/* Comparison table */}
			{selected.length === 0 ? (
				<div className="p-8 border border-dashed border-border rounded-lg text-center text-xs text-muted-foreground">
					Ajoutez au moins deux villes pour les comparer.
				</div>
			) : (
				<div className="overflow-x-auto border border-border rounded-lg">
					<table className="w-full text-xs font-mono">
						<thead className="bg-muted/40">
							<tr className="text-left text-muted-foreground">
								<th className="px-3 py-2 font-medium">Métrique</th>
								{rows.map((r) => (
									<th key={r.id} className="px-3 py-2 font-medium">
										<div className="flex items-center justify-between gap-2">
											<span className="truncate">
												{r.name}
												<span className="text-muted-foreground"> · {r.country}</span>
											</span>
											<button
												type="button"
												onClick={() => removeCity(r.id)}
												className="shrink-0 p-0.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive"
												aria-label={`Retirer ${r.name}`}
											>
												<X className="size-3" />
											</button>
										</div>
									</th>
								))}
							</tr>
						</thead>
						<tbody className="divide-y divide-border">
							<MetricRow label="Température" rows={rows} render={(r) => (r.weather ? `${r.weather.main.temp.toFixed(1)} °C` : "—")} />
							<MetricRow label="Ressenti" rows={rows} render={(r) => (r.weather ? `${r.weather.main.feels_like.toFixed(1)} °C` : "—")} />
							<MetricRow label="Humidité" rows={rows} render={(r) => (r.weather ? `${r.weather.main.humidity} %` : "—")} />
							<MetricRow label="Vent" rows={rows} render={(r) => (r.weather ? `${r.weather.wind.speed.toFixed(1)} m/s` : "—")} />
							<MetricRow label="Pression" rows={rows} render={(r) => (r.weather ? `${r.weather.main.pressure} hPa` : "—")} />
							<MetricRow
								label="AQI"
								rows={rows}
								render={(r) => {
									if (!r.air?.list?.[0]) return "—";
									const aqi = r.air.list[0].main.aqi;
									return `${aqi} — ${AQI_LEVEL_LABEL[aqi] ?? ""}`;
								}}
							/>
							<MetricRow label="PM2.5" rows={rows} render={(r) => (r.air?.list?.[0] ? `${r.air.list[0].components.pm2_5.toFixed(1)} µg/m³` : "—")} />
							<MetricRow label="PM10" rows={rows} render={(r) => (r.air?.list?.[0] ? `${r.air.list[0].components.pm10.toFixed(1)} µg/m³` : "—")} />
							<MetricRow label="O₃" rows={rows} render={(r) => (r.air?.list?.[0] ? `${r.air.list[0].components.o3.toFixed(1)} µg/m³` : "—")} />
							<MetricRow label="NO₂" rows={rows} render={(r) => (r.air?.list?.[0] ? `${r.air.list[0].components.no2.toFixed(1)} µg/m³` : "—")} />
						</tbody>
					</table>
				</div>
			)}

			{/* Side-by-side chart */}
			{chartData.length >= 2 && (
				<div className="border border-border rounded-lg p-4 space-y-2">
					<h3 className="text-xs font-semibold text-foreground">Comparaison visuelle</h3>
					<div style={{ width: "100%", height: 300 }}>
						<ResponsiveContainer>
							<BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
								<CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
								<XAxis dataKey="city" tick={{ fontSize: 11 }} />
								<YAxis tick={{ fontSize: 11 }} />
								<Tooltip contentStyle={{ fontSize: 12 }} />
								<Legend wrapperStyle={{ fontSize: 11 }} />
								<Bar dataKey="Temp (°C)" fill="#f59e0b" />
								<Bar dataKey="Humidité (%)" fill="#3b82f6" />
								<Bar dataKey="PM2.5 (µg/m³)" fill="#ef4444" />
							</BarChart>
						</ResponsiveContainer>
					</div>
				</div>
			)}
		</div>
	);
}

function MetricRow({
	label,
	rows,
	render,
}: {
	label: string;
	rows: CompareRow[];
	render: (r: CompareRow) => string;
}) {
	return (
		<tr>
			<td className="px-3 py-2 text-muted-foreground font-medium">{label}</td>
			{rows.map((r) => (
				<td key={r.id} className="px-3 py-2 text-foreground">
					{r.loading ? "…" : r.error ? "err" : render(r)}
				</td>
			))}
		</tr>
	);
}
