import { useState } from "react";
import { useMutation, useQueries } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, Route, Search, Loader2, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	Map,
	MapControls,
	MapMarker,
	MapRoute,
	MarkerContent,
} from "@/components/ui/map";
import { weatherAPI } from "@/api/weather";
import { getDrivingRoute, sampleWaypoints, type RouteResponse } from "@/api/routing";
import { useLocationSearch } from "@/hooks/use-weather";
import type { Coordinates, GeocodingResponse } from "@/api/types";

interface Endpoint {
	label: string;
	coords: Coordinates;
}

const WAYPOINT_COUNT = 6;

function LocationPicker({
	label,
	value,
	onChange,
}: {
	label: string;
	value: Endpoint | null;
	onChange: (e: Endpoint | null) => void;
}) {
	const [query, setQuery] = useState("");
	const search = useLocationSearch(query);

	const pick = (g: GeocodingResponse) => {
		onChange({
			label: `${g.name}${g.state ? ", " + g.state : ""} — ${g.country}`,
			coords: { lat: g.lat, lon: g.lon },
		});
		setQuery("");
	};

	return (
		<div className="space-y-1">
			<label className="text-xs font-medium text-foreground">{label}</label>
			{value ? (
				<div className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-border bg-muted/40 font-mono text-xs">
					<span className="truncate">{value.label}</span>
					<button
						type="button"
						onClick={() => onChange(null)}
						className="text-muted-foreground hover:text-destructive"
					>
						×
					</button>
				</div>
			) : (
				<div className="relative">
					<input
						type="text"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Chercher une ville (min. 3 caractères)"
						className="w-full text-xs px-3 py-2 rounded-md border border-border bg-background text-foreground font-mono"
					/>
					{query.trim().length >= 3 && search.data && search.data.length > 0 && (
						<ul className="absolute z-20 mt-1 w-full max-h-48 overflow-auto rounded-md border border-border bg-popover shadow-lg">
							{search.data.map((g, i) => (
								<li key={`${g.lat}-${g.lon}-${i}`}>
									<button
										type="button"
										onClick={() => pick(g)}
										className="w-full text-left px-3 py-2 text-xs font-mono hover:bg-muted"
									>
										{g.name}
										{g.state ? `, ${g.state}` : ""} — {g.country}
									</button>
								</li>
							))}
						</ul>
					)}
				</div>
			)}
		</div>
	);
}

export function JourneyPage() {
	const [start, setStart] = useState<Endpoint | null>(null);
	const [end, setEnd] = useState<Endpoint | null>(null);

	const routeMutation = useMutation({
		mutationFn: async ({ s, e }: { s: Coordinates; e: Coordinates }) => getDrivingRoute(s, e),
	});

	const waypoints = routeMutation.data
		? sampleWaypoints(routeMutation.data, WAYPOINT_COUNT)
		: [];

	const weatherQueries = useQueries({
		queries: waypoints.map((wp) => ({
			queryKey: ["journey-weather", wp.lat, wp.lon],
			queryFn: () => weatherAPI.getCurrentWeather({ lat: wp.lat, lon: wp.lon }),
			staleTime: 5 * 60 * 1000,
			enabled: Boolean(routeMutation.data),
		})),
	});

	const canCompute = Boolean(start && end) && !routeMutation.isPending;

	const compute = () => {
		if (!start || !end) return;
		routeMutation.mutate({ s: start.coords, e: end.coords });
	};

	return (
		<div className="space-y-6 min-w-0">
			<div className="flex items-center justify-between gap-3 border-b border-border/80 pb-3">
				<div className="flex items-center gap-2 min-w-0">
					<Link to="/" className="shrink-0">
						<Button variant="outline" size="sm" className="h-8 w-8 p-0 rounded-md" aria-label="Retour">
							<ArrowLeft className="size-3.5" />
						</Button>
					</Link>
					<Route className="size-4 text-muted-foreground shrink-0" />
					<div className="min-w-0">
						<h1 className="text-sm font-semibold text-foreground truncate">Mode Trajet</h1>
						<p className="font-mono text-[11px] text-muted-foreground truncate">
							Météo échelonnée le long d'un itinéraire routier
						</p>
					</div>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end">
				<LocationPicker label="Départ" value={start} onChange={setStart} />
				<LocationPicker label="Arrivée" value={end} onChange={setEnd} />
				<Button
					type="button"
					onClick={compute}
					disabled={!canCompute}
					className="h-9"
				>
					{routeMutation.isPending ? (
						<>
							<Loader2 className="size-3.5 mr-2 animate-spin" />
							Calcul…
						</>
					) : (
						<>
							<Search className="size-3.5 mr-2" />
							Calculer
						</>
					)}
				</Button>
			</div>

			{routeMutation.error && (
				<Alert variant="destructive" className="p-4">
					<div className="flex items-start gap-3">
						<AlertTriangle className="size-5 text-destructive shrink-0 mt-0.5" />
						<div>
							<AlertTitle className="text-sm font-semibold">Itinéraire indisponible</AlertTitle>
							<AlertDescription className="text-xs mt-1">
								{(routeMutation.error as Error).message}
								<br />
								<span className="text-muted-foreground">
									Vérifiez que <code>VITE_OPENROUTESERVICE_API_KEY</code> est bien renseignée dans <code>.env</code>
									(clé gratuite sur <a className="underline" href="https://openrouteservice.org/dev/#/signup" target="_blank" rel="noreferrer">openrouteservice.org</a>).
								</span>
							</AlertDescription>
						</div>
					</div>
				</Alert>
			)}

			{routeMutation.data && (
				<>
					<RouteSummary route={routeMutation.data} />

					<div className="w-full h-[380px] rounded-lg overflow-hidden border border-border relative z-0">
						<Map
							center={[
								(start!.coords.lon + end!.coords.lon) / 2,
								(start!.coords.lat + end!.coords.lat) / 2,
							]}
							zoom={5}
						>
							<MapControls showZoom position="top-right" />
							<MapRoute coordinates={routeMutation.data.coordinates} color="#3b82f6" width={4} />
							{waypoints.map((wp, i) => (
								<MapMarker key={i} longitude={wp.lon} latitude={wp.lat}>
									<MarkerContent>
										<div className="rounded-full bg-background border-2 border-primary text-foreground text-[10px] font-mono w-6 h-6 flex items-center justify-center shadow">
											{i + 1}
										</div>
									</MarkerContent>
								</MapMarker>
							))}
						</Map>
					</div>

					<div>
						<h3 className="text-xs font-semibold text-foreground mb-2">
							Météo aux {waypoints.length} points d'étape
						</h3>
						<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
							{waypoints.map((wp, i) => {
								const q = weatherQueries[i];
								const w = q?.data;
								return (
									<div
										key={i}
										className="border border-border rounded-lg p-3 bg-card space-y-1"
									>
										<div className="flex items-center justify-between">
											<span className="text-[10px] font-mono text-muted-foreground">#{i + 1}</span>
											<span className="text-[10px] font-mono text-muted-foreground">
												{wp.progressKm.toFixed(0)} km
											</span>
										</div>
										<div className="text-xs font-semibold text-foreground truncate">
											{w?.name ?? "…"}
										</div>
										{q?.isLoading ? (
											<div className="text-[10px] text-muted-foreground font-mono">Chargement…</div>
										) : q?.error ? (
											<div className="text-[10px] text-destructive font-mono">err</div>
										) : w ? (
											<>
												<div className="text-lg font-bold text-foreground">
													{w.main.temp.toFixed(0)}°C
												</div>
												<div className="text-[10px] text-muted-foreground capitalize">
													{w.weather[0]?.description ?? ""}
												</div>
												<div className="text-[10px] font-mono text-muted-foreground">
													💧 {w.main.humidity}% · 💨 {w.wind.speed.toFixed(1)} m/s
												</div>
											</>
										) : null}
									</div>
								);
							})}
						</div>
					</div>
				</>
			)}

			{!routeMutation.data && !routeMutation.isPending && !routeMutation.error && (
				<div className="p-8 border border-dashed border-border rounded-lg text-center text-xs text-muted-foreground space-y-1">
					<p>Choisissez un point de départ et une arrivée, puis cliquez sur <strong>Calculer</strong>.</p>
					<p className="font-mono text-[10px]">
						L'app échantillonne {WAYPOINT_COUNT} points le long de l'itinéraire et récupère la météo pour chacun.
					</p>
				</div>
			)}
		</div>
	);
}

function RouteSummary({ route }: { route: RouteResponse }) {
	const hours = Math.floor(route.durationMin / 60);
	const mins = Math.round(route.durationMin % 60);
	return (
		<div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs font-mono">
			<div className="p-3 rounded-lg border border-border bg-muted/40">
				<div className="text-[10px] text-muted-foreground uppercase">Distance</div>
				<div className="text-base font-bold text-foreground">{route.distanceKm.toFixed(0)} km</div>
			</div>
			<div className="p-3 rounded-lg border border-border bg-muted/40">
				<div className="text-[10px] text-muted-foreground uppercase">Durée estimée</div>
				<div className="text-base font-bold text-foreground">
					{hours > 0 ? `${hours}h ` : ""}
					{mins} min
				</div>
			</div>
			<div className="p-3 rounded-lg border border-border bg-muted/40 col-span-2 md:col-span-1">
				<div className="text-[10px] text-muted-foreground uppercase">Points de mesure</div>
				<div className="text-base font-bold text-foreground">{WAYPOINT_COUNT}</div>
			</div>
		</div>
	);
}
