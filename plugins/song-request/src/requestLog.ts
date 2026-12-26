import { appendRequestLogLine, chooseRequestLogPath, clearRequestLogFile, ensureRequestLogFile, resolveRequestLogPath } from "./requestLog.native";
import { settings } from "./storage";
import type { ResolvedTrack } from "./tidal";
import { trace } from "./trace";

export function formatRequestLogLine(track: Pick<ResolvedTrack, "artists" | "title">) {
	return `${track.artists} - ${track.title}`;
}

export async function prepareRequestLog() {
	if (!settings.logRequestsToFile) return;

	await ensureRequestLogFile(settings.requestLogPath).catch((error) => {
		trace.msg.err.withContext("Prepare song request log")(error);
	});
}

export async function logSuccessfulRequest(track: Pick<ResolvedTrack, "artists" | "title">) {
	if (!settings.logRequestsToFile) return;

	await appendRequestLogLine(settings.requestLogPath, formatRequestLogLine(track)).catch((error) => {
		trace.msg.err.withContext("Append song request log")(error);
	});
}

export async function getResolvedRequestLogPath() {
	return resolveRequestLogPath(settings.requestLogPath);
}

export async function pickRequestLogPath() {
	return chooseRequestLogPath(settings.requestLogPath);
}

export async function resetRequestLogFile() {
	return clearRequestLogFile(settings.requestLogPath);
}
