import type { Coordinates } from "./types";

const ORS_BASE = "https://api.openrouteservice.org";

export interface RouteResponse {
	distanceKm: number;
	durationMin: number;
	// Full ordered list of [lon, lat] pairs (GeoJSON convention).
	coordinates: Array<[number, number]>;
}

export class RoutingError extends Error {
	readonly status: number;
	constructor(message: string, status: number) {
		super(message);
		this.status = status;
		this.name = "RoutingError";
	}
}

function getKey(): string {
	const key = import.meta.env.VITE_OPENROUTESERVICE_API_KEY;
	if (!key || key === "PUT_YOUR_OPENROUTESERVICE_KEY_HERE") {
		throw new RoutingError(
			"Clé OpenRouteService manquante — ajoutez VITE_OPENROUTESERVICE_API_KEY dans .env",
			0,
		);
	}
	return key;
}

export async function getDrivingRoute(
	start: Coordinates,
	end: Coordinates,
): Promise<RouteResponse> {
	const key = getKey();
	const params = new URLSearchParams({
		api_key: key,
		start: `${start.lon},${start.lat}`,
		end: `${end.lon},${end.lat}`,
	});
	const res = await fetch(
		`${ORS_BASE}/v2/directions/driving-car?${params.toString()}`,
	);
	if (!res.ok) {
		let detail = "";
		try {
			const j = await res.json();
			detail = j?.error?.message ?? j?.error ?? "";
		} catch {
			// ignore JSON parse errors
		}
		throw new RoutingError(
			`OpenRouteService HTTP ${res.status}${detail ? ` — ${detail}` : ""}`,
			res.status,
		);
	}
	const data = (await res.json()) as {
		features: Array<{
			geometry: { coordinates: Array<[number, number]> };
			properties: { summary: { distance: number; duration: number } };
		}>;
	};
	const feat = data.features?.[0];
	if (!feat) throw new RoutingError("Aucun itinéraire trouvé", 404);
	return {
		distanceKm: feat.properties.summary.distance / 1000,
		durationMin: feat.properties.summary.duration / 60,
		coordinates: feat.geometry.coordinates,
	};
}

// Evenly sample N waypoints along the route (index-based, keeps start+end).
export function sampleWaypoints(
	route: RouteResponse,
	n: number,
): Array<{ lat: number; lon: number; progressKm: number }> {
	const pts = route.coordinates;
	if (pts.length === 0) return [];
	const take = Math.max(2, Math.min(n, pts.length));
	const step = (pts.length - 1) / (take - 1);
	const out: Array<{ lat: number; lon: number; progressKm: number }> = [];
	for (let i = 0; i < take; i++) {
		const idx = Math.round(i * step);
		const [lon, lat] = pts[idx];
		out.push({
			lat,
			lon,
			progressKm: (route.distanceKm * i) / (take - 1),
		});
	}
	return out;
}
