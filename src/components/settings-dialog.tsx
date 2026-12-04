import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	Settings,
	Thermometer,
	Clock,
	Wind,
	Gauge,
	Compass,
	Sun,
	Moon,
	Monitor,
	BellRing,
} from "lucide-react";
import {
	useUnitSettings,
	WindSpeedUnit,
	PressureUnit,
	DistanceUnit,
} from "@/context/unit-settings-provider";
import { useTheme } from "@/context/theme-provider";
import { AQI_LEVEL_LABEL, useAqiAlerts } from "@/hooks/use-aqi-alerts";

export function SettingsDialog() {
	const [open, setOpen] = useState(false);
	const { theme, setTheme } = useTheme();
	const {
		tempUnit,
		setTempUnit,
		timeFormat,
		setTimeFormat,
		windSpeedUnit,
		setWindSpeedUnit,
		pressureUnit,
		setPressureUnit,
		distanceUnit,
		setDistanceUnit,
	} = useUnitSettings();
	const { settings: alertSettings, setSettings: setAlertSettings } = useAqiAlerts();

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<button
					type="button"
					className="h-8 w-8 flex items-center justify-center border border-border bg-background hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded-md"
					title="Paramètres & unités"
					aria-label="Ouvrir les paramètres"
				>
					<Settings className="size-4" />
				</button>
			</DialogTrigger>

			<DialogContent className="sm:max-w-md border-border bg-card max-h-[90vh] overflow-y-auto scrollbar-hide">
				<DialogHeader className="text-left pb-2 border-b border-border/60">
					<DialogTitle className="text-base font-semibold tracking-tight text-foreground flex items-center gap-2">
						<Settings className="size-4 text-muted-foreground" />
						Paramètres
					</DialogTitle>
					<DialogDescription>
						Configurez le thème et les unités utilisés dans toutes les données météo et prévisions.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-3 py-1">
					{/* Theme Toggle */}
					<div className="flex flex-col gap-2 p-3 rounded-lg border border-border/50 bg-muted/20">
						<div className="flex items-center gap-2.5">
							<div className="p-1.5 rounded-md bg-muted/50 border border-border/50 shrink-0">
								{theme === "dark" ? (
									<Moon className="size-4 text-foreground" />
								) : theme === "light" ? (
									<Sun className="size-4 text-foreground" />
								) : (
									<Monitor className="size-4 text-foreground" />
								)}
							</div>
							<div>
								<p className="text-xs font-semibold text-foreground">Thème</p>
								<p className="text-[11px] text-muted-foreground font-mono">Mode d'apparence</p>
							</div>
						</div>
						<div className="w-full grid grid-cols-3 border border-border bg-muted/40 p-0.5 rounded-md">
							<button
								type="button"
								onClick={() => setTheme("light")}
								className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
									theme === "light"
										? "bg-background text-foreground shadow-sm border border-border/80"
										: "text-muted-foreground hover:text-foreground border border-transparent"
								}`}
							>
								<Sun className="size-3" />
								Clair
							</button>
							<button
								type="button"
								onClick={() => setTheme("dark")}
								className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
									theme === "dark"
										? "bg-background text-foreground shadow-sm border border-border/80"
										: "text-muted-foreground hover:text-foreground border border-transparent"
								}`}
							>
								<Moon className="size-3" />
								Sombre
							</button>
							<button
								type="button"
								onClick={() => setTheme("system")}
								className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
									theme === "system"
										? "bg-background text-foreground shadow-sm border border-border/80"
										: "text-muted-foreground hover:text-foreground border border-transparent"
								}`}
							>
								<Monitor className="size-3" />
								Système
							</button>
						</div>
					</div>

					{/* 1. Temperature Toggle */}
					<div className="flex flex-col gap-2 p-3 rounded-lg border border-border/50 bg-muted/20">
						<div className="flex items-center gap-2.5">
							<div className="p-1.5 rounded-md bg-muted/50 border border-border/50 shrink-0">
								<Thermometer className="size-4 text-foreground" />
							</div>
							<div>
								<p className="text-xs font-semibold text-foreground">Température</p>
								<p className="text-[11px] text-muted-foreground font-mono">Échelle des degrés</p>
							</div>
						</div>
						<div className="w-full grid grid-cols-2 border border-border bg-muted/40 p-0.5 rounded-md">
							<button
								type="button"
								onClick={() => setTempUnit("C")}
								className={`flex items-center justify-center py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
									tempUnit === "C"
										? "bg-background text-foreground shadow-sm border border-border/80"
										: "text-muted-foreground hover:text-foreground border border-transparent"
								}`}
							>
								Celsius (°C)
							</button>
							<button
								type="button"
								onClick={() => setTempUnit("F")}
								className={`flex items-center justify-center py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
									tempUnit === "F"
										? "bg-background text-foreground shadow-sm border border-border/80"
										: "text-muted-foreground hover:text-foreground border border-transparent"
								}`}
							>
								Fahrenheit (°F)
							</button>
						</div>
					</div>

					{/* 2. Time Format Toggle */}
					<div className="flex flex-col gap-2 p-3 rounded-lg border border-border/50 bg-muted/20">
						<div className="flex items-center gap-2.5">
							<div className="p-1.5 rounded-md bg-muted/50 border border-border/50 shrink-0">
								<Clock className="size-4 text-foreground" />
							</div>
							<div>
								<p className="text-xs font-semibold text-foreground">Format horaire</p>
								<p className="text-[11px] text-muted-foreground font-mono">Affichage de l'horloge</p>
							</div>
						</div>
						<div className="w-full grid grid-cols-2 border border-border bg-muted/40 p-0.5 rounded-md">
							<button
								type="button"
								onClick={() => setTimeFormat("12h")}
								className={`flex items-center justify-center py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
									timeFormat === "12h"
										? "bg-background text-foreground shadow-sm border border-border/80"
										: "text-muted-foreground hover:text-foreground border border-transparent"
								}`}
							>
								12 heures
							</button>
							<button
								type="button"
								onClick={() => setTimeFormat("24h")}
								className={`flex items-center justify-center py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
									timeFormat === "24h"
										? "bg-background text-foreground shadow-sm border border-border/80"
										: "text-muted-foreground hover:text-foreground border border-transparent"
								}`}
							>
								24 heures
							</button>
						</div>
					</div>

					{/* 3. Wind Speed Toggle */}
					<div className="flex flex-col gap-2 p-3 rounded-lg border border-border/50 bg-muted/20">
						<div className="flex items-center gap-2.5">
							<div className="p-1.5 rounded-md bg-muted/50 border border-border/50 shrink-0">
								<Wind className="size-4 text-foreground" />
							</div>
							<div>
								<p className="text-xs font-semibold text-foreground">Vitesse du vent</p>
								<p className="text-[11px] text-muted-foreground font-mono">Unité de vitesse</p>
							</div>
						</div>
						<div className="w-full grid grid-cols-4 border border-border bg-muted/40 p-0.5 rounded-md">
							{(["km/h", "mph", "m/s", "knots"] as WindSpeedUnit[]).map((unit) => (
								<button
									key={unit}
									type="button"
									onClick={() => setWindSpeedUnit(unit)}
									className={`flex items-center justify-center py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
										windSpeedUnit === unit
											? "bg-background text-foreground shadow-sm border border-border/80"
											: "text-muted-foreground hover:text-foreground border border-transparent"
									}`}
								>
									{unit}
								</button>
							))}
						</div>
					</div>

					{/* 4. Atmospheric Pressure Toggle */}
					<div className="flex flex-col gap-2 p-3 rounded-lg border border-border/50 bg-muted/20">
						<div className="flex items-center gap-2.5">
							<div className="p-1.5 rounded-md bg-muted/50 border border-border/50 shrink-0">
								<Gauge className="size-4 text-foreground" />
							</div>
							<div>
								<p className="text-xs font-semibold text-foreground">Pression atmosphérique</p>
								<p className="text-[11px] text-muted-foreground font-mono">Unité barométrique</p>
							</div>
						</div>
						<div className="w-full grid grid-cols-3 border border-border bg-muted/40 p-0.5 rounded-md">
							{(["hPa", "psi", "mmHg"] as PressureUnit[]).map((unit) => (
								<button
									key={unit}
									type="button"
									onClick={() => setPressureUnit(unit)}
									className={`flex items-center justify-center py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
										pressureUnit === unit
											? "bg-background text-foreground shadow-sm border border-border/80"
											: "text-muted-foreground hover:text-foreground border border-transparent"
									}`}
								>
									{unit}
								</button>
							))}
						</div>
					</div>

					{/* 5. Distance Toggle */}
					<div className="flex flex-col gap-2 p-3 rounded-lg border border-border/50 bg-muted/20">
						<div className="flex items-center gap-2.5">
							<div className="p-1.5 rounded-md bg-muted/50 border border-border/50 shrink-0">
								<Compass className="size-4 text-foreground" />
							</div>
							<div>
								<p className="text-xs font-semibold text-foreground">Distance</p>
								<p className="text-[11px] text-muted-foreground font-mono">Visibilité & portée</p>
							</div>
						</div>
						<div className="w-full grid grid-cols-2 border border-border bg-muted/40 p-0.5 rounded-md">
							{(["km", "mph"] as DistanceUnit[]).map((unit) => (
								<button
									key={unit}
									type="button"
									onClick={() => setDistanceUnit(unit)}
									className={`flex items-center justify-center py-1.5 text-xs font-mono font-medium transition-colors cursor-pointer rounded-sm ${
										distanceUnit === unit
											? "bg-background text-foreground shadow-sm border border-border/80"
											: "text-muted-foreground hover:text-foreground border border-transparent"
									}`}
								>
									{unit}
								</button>
							))}
						</div>
					</div>

					{/* 6. AQI Alerts (SkyScope add-on) */}
					<div className="flex flex-col gap-2 p-3 rounded-lg border border-border/50 bg-muted/20">
						<div className="flex items-center justify-between gap-2.5">
							<div className="flex items-center gap-2.5">
								<div className="p-1.5 rounded-md bg-muted/50 border border-border/50 shrink-0">
									<BellRing className="size-4 text-foreground" />
								</div>
								<div>
									<p className="text-xs font-semibold text-foreground">Alertes qualité d'air</p>
									<p className="text-[11px] text-muted-foreground font-mono">Prévenir au dépassement de seuil</p>
								</div>
							</div>
							<label className="flex items-center gap-2 cursor-pointer text-[11px] font-mono text-muted-foreground">
								<input
									type="checkbox"
									checked={alertSettings.enabled}
									onChange={(e) => setAlertSettings({ ...alertSettings, enabled: e.target.checked })}
								/>
								{alertSettings.enabled ? "Activé" : "Désactivé"}
							</label>
						</div>

						<div className="w-full grid grid-cols-5 border border-border bg-muted/40 p-0.5 rounded-md">
							{([1, 2, 3, 4, 5] as const).map((lvl) => (
								<button
									key={lvl}
									type="button"
									disabled={!alertSettings.enabled}
									onClick={() => setAlertSettings({ ...alertSettings, maxAqi: lvl })}
									className={`flex items-center justify-center py-1.5 text-[11px] font-mono font-medium transition-colors cursor-pointer rounded-sm disabled:opacity-40 disabled:cursor-not-allowed ${
										alertSettings.maxAqi === lvl
											? "bg-background text-foreground shadow-sm border border-border/80"
											: "text-muted-foreground hover:text-foreground border border-transparent"
									}`}
									title={`Seuil AQI = ${AQI_LEVEL_LABEL[lvl]}`}
								>
									{lvl}
								</button>
							))}
						</div>
						<p className="text-[10px] text-muted-foreground font-mono">
							Seuil AQI max : <strong>{alertSettings.maxAqi} — {AQI_LEVEL_LABEL[alertSettings.maxAqi]}</strong>. Alerte si AQI &gt; seuil.
						</p>

						<label className="flex items-center justify-between gap-2 pt-1">
							<span className="text-[11px] font-mono text-muted-foreground">PM2.5 max (µg/m³)</span>
							<input
								type="number"
								min={0}
								max={500}
								step={5}
								disabled={!alertSettings.enabled}
								value={alertSettings.maxPm25}
								onChange={(e) => {
									const v = Number(e.target.value);
									if (Number.isFinite(v)) setAlertSettings({ ...alertSettings, maxPm25: v });
								}}
								className="w-20 text-right text-xs font-mono px-2 py-1 rounded-md border border-border bg-background text-foreground disabled:opacity-40"
							/>
						</label>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
