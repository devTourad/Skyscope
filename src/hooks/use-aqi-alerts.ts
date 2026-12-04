import { useCallback } from "react";
import { useLocalStorage } from "./use-local-storage";

export interface AqiAlertSettings {
	enabled: boolean;
	maxAqi: 1 | 2 | 3 | 4 | 5;
	maxPm25: number;
}

export const DEFAULT_ALERT_SETTINGS: AqiAlertSettings = {
	enabled: true,
	maxAqi: 3,
	maxPm25: 35,
};

export interface AqiBreachReason {
	aqi?: { current: number; threshold: number };
	pm25?: { current: number; threshold: number };
}

export function useAqiAlerts() {
	const [settings, setSettings] = useLocalStorage<AqiAlertSettings>(
		"skyscope:aqi-alerts",
		DEFAULT_ALERT_SETTINGS,
	);

	const evaluate = useCallback(
		(aqi: number | null | undefined, pm25: number | null | undefined): AqiBreachReason | null => {
			if (!settings.enabled) return null;
			const reason: AqiBreachReason = {};
			if (typeof aqi === "number" && aqi > settings.maxAqi) {
				reason.aqi = { current: aqi, threshold: settings.maxAqi };
			}
			if (typeof pm25 === "number" && pm25 > settings.maxPm25) {
				reason.pm25 = { current: pm25, threshold: settings.maxPm25 };
			}
			return reason.aqi || reason.pm25 ? reason : null;
		},
		[settings],
	);

	return { settings, setSettings, evaluate };
}

export const AQI_LEVEL_LABEL: Record<number, string> = {
	1: "Bon",
	2: "Correct",
	3: "Modéré",
	4: "Médiocre",
	5: "Très médiocre",
};
