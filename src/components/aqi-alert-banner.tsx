import { AlertTriangle, BellRing } from "lucide-react";
import { AQI_LEVEL_LABEL, useAqiAlerts } from "@/hooks/use-aqi-alerts";
import type { AirPollutionData } from "@/api/types";

interface Props {
	data: AirPollutionData | null | undefined;
	locationLabel?: string;
}

export function AqiAlertBanner({ data, locationLabel }: Props) {
	const { evaluate } = useAqiAlerts();
	if (!data?.list?.[0]) return null;

	const sample = data.list[0];
	const breach = evaluate(sample.main.aqi, sample.components.pm2_5);
	if (!breach) return null;

	return (
		<div
			role="alert"
			className="flex items-start gap-3 p-4 border border-destructive/60 bg-destructive/10 rounded-lg"
		>
			<AlertTriangle className="size-5 shrink-0 text-destructive mt-0.5" />
			<div className="flex-1 space-y-1">
				<div className="flex items-center gap-2">
					<BellRing className="size-3.5 text-destructive" />
					<span className="text-xs font-semibold text-destructive uppercase tracking-wide">
						Seuil de qualité d'air dépassé{locationLabel ? ` — ${locationLabel}` : ""}
					</span>
				</div>
				<ul className="text-xs text-foreground/90 font-mono space-y-0.5">
					{breach.aqi && (
						<li>
							AQI : <strong>{AQI_LEVEL_LABEL[breach.aqi.current] ?? breach.aqi.current}</strong>
							{" "}(niveau {breach.aqi.current}) &gt; seuil {AQI_LEVEL_LABEL[breach.aqi.threshold]} (niveau {breach.aqi.threshold})
						</li>
					)}
					{breach.pm25 && (
						<li>
							PM2.5 : <strong>{breach.pm25.current.toFixed(1)} µg/m³</strong> &gt; seuil {breach.pm25.threshold} µg/m³
						</li>
					)}
				</ul>
				<p className="text-[11px] text-muted-foreground pt-0.5">
					Modifiez les seuils depuis ⚙ Paramètres → Alertes qualité d'air.
				</p>
			</div>
		</div>
	);
}
