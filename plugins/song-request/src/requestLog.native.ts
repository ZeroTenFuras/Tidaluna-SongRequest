import { appendFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve } from "node:path";

const DEFAULT_LOG_FILE_NAME = "tidaluna-song-requests.txt";

declare const luna: {
	showSaveDialog: (options: {
		title?: string;
		defaultPath?: string;
		filters?: Array<{ name: string; extensions: string[] }>;
	}) => Promise<{ canceled: boolean; filePath: string }>;
};

export async function resolveRequestLogPath(configuredPath: string) {
	const trimmed = configuredPath.trim();
	if (trimmed !== "") {
		const expanded = expandHome(trimmed);
		return assertSafePath(isAbsolute(expanded) ? expanded : resolve(expanded));
	}

	return assertSafePath(join(getHomeDirectory(), "Documents", DEFAULT_LOG_FILE_NAME));
}

export async function ensureRequestLogFile(configuredPath: string) {
	const filePath = await resolveRequestLogPath(configuredPath);
	await mkdir(dirname(filePath), { recursive: true });
	await appendFile(filePath, "", "utf8");
	return filePath;
}

export async function appendRequestLogLine(configuredPath: string, line: string) {
	const filePath = await ensureRequestLogFile(configuredPath);
	const sanitized = line.replace(/[\r\n]+/g, " ").trim();
	if (sanitized === "") return filePath;

	await appendFile(filePath, `${sanitized}\n`, "utf8");
	return filePath;
}

export async function clearRequestLogFile(configuredPath: string) {
	const filePath = await resolveRequestLogPath(configuredPath);
	await mkdir(dirname(filePath), { recursive: true });
	await writeFile(filePath, "", "utf8");
	return filePath;
}

export async function chooseRequestLogPath(configuredPath: string) {
	const defaultPath = await resolveRequestLogPath(configuredPath).catch(() => join(getHomeDirectory(), "Documents", DEFAULT_LOG_FILE_NAME));
	const result = await luna.showSaveDialog({
		title: "Choose song request log file",
		defaultPath,
		filters: [{ name: "Text files", extensions: ["txt"] }],
	});

	if (result.canceled || result.filePath.trim() === "") return undefined;
	return assertSafePath(result.filePath);
}

function expandHome(filePath: string) {
	if (filePath === "~") return getHomeDirectory();
	if (filePath.startsWith("~/") || filePath.startsWith("~\\")) return join(getHomeDirectory(), filePath.slice(2));
	return filePath;
}

function getHomeDirectory() {
	const home = process.env.HOME || process.env.USERPROFILE || "";
	if (home.trim() === "") throw new Error("Could not determine the home directory for the request log.");
	return home;
}

function assertSafePath(filePath: string) {
	if (filePath.trim() === "" || filePath.includes("\0")) throw new Error("Invalid request log path.");
	return filePath;
}
