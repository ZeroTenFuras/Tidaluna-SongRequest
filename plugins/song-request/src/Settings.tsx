import React from "react";

import {
	LunaButtonSetting,
	LunaNumberSetting,
	LunaSettings,
	LunaSwitchSetting,
	LunaTextSetting,
} from "@luna/ui";

import { getResolvedRequestLogPath, pickRequestLogPath, prepareRequestLog, resetRequestLogFile } from "./requestLog";
import { restartStreamerBot, sendTestReply, stopStreamerBot } from "./runtime";
import { settings } from "./storage";

type TextChange = React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;
type SwitchChange = React.ChangeEvent<HTMLInputElement>;

export const Settings = () => {
	const [enabled, setEnabled] = React.useState(settings.enabled);
	const [host, setHost] = React.useState(settings.host);
	const [endpoint, setEndpoint] = React.useState(settings.endpoint);
	const [password, setPassword] = React.useState(settings.password);
	const [command, setCommand] = React.useState(settings.command);
	const [removeCommand, setRemoveCommand] = React.useState(settings.removeCommand);
	const [wrongSongCommand, setWrongSongCommand] = React.useState(settings.wrongSongCommand);
	const [ignoreSharedChatGuestMessages, setIgnoreSharedChatGuestMessages] = React.useState(settings.ignoreSharedChatGuestMessages);
	const [chatReplies, setChatReplies] = React.useState(settings.chatReplies);
	const [allowDuplicates, setAllowDuplicates] = React.useState(settings.allowDuplicates);
	const [autoPlayWhenIdle, setAutoPlayWhenIdle] = React.useState(settings.autoPlayWhenIdle);
	const [logRequestsToFile, setLogRequestsToFile] = React.useState(settings.logRequestsToFile);
	const [requestLogPath, setRequestLogPath] = React.useState(settings.requestLogPath);
	const [resolvedRequestLogPath, setResolvedRequestLogPath] = React.useState("");

	React.useEffect(() => {
		getResolvedRequestLogPath()
			.then(setResolvedRequestLogPath)
			.catch(() => setResolvedRequestLogPath(""));
	}, [requestLogPath]);

	const reconnect = React.useCallback(() => {
		if (settings.enabled) restartStreamerBot();
		else stopStreamerBot();
	}, []);

	return (
		<LunaSettings>
			<LunaSwitchSetting
				title="Enable song requests"
				desc="Connect to Streamer.bot and listen for Twitch chat song request commands."
				checked={enabled}
				onChange={(_: SwitchChange, checked?: boolean) => {
					const nextEnabled = checked ?? false;
					setEnabled((settings.enabled = nextEnabled));
					if (nextEnabled) restartStreamerBot();
					else stopStreamerBot();
				}}
			/>
			<LunaTextSetting
				title="Streamer.bot host"
				desc="WebSocket Server address from Streamer.bot. The default is 127.0.0.1."
				value={host}
				onChange={(event: TextChange) => setHost((settings.host = event.target.value))}
				onBlur={reconnect}
			/>
			<LunaNumberSetting
				title="Streamer.bot port"
				desc="WebSocket Server port. The default is 8080."
				min={1}
				max={65535}
				value={settings.port}
				onNumber={(port: number) => {
					settings.port = port;
				}}
				onBlur={reconnect}
			/>
			<LunaTextSetting
				title="Streamer.bot endpoint"
				desc="WebSocket endpoint path. The default is /."
				value={endpoint}
				onChange={(event: TextChange) => setEndpoint((settings.endpoint = event.target.value))}
				onBlur={reconnect}
			/>
			<LunaTextSetting
				type="password"
				title="Streamer.bot password"
				desc="Required when Streamer.bot reports that SendMessage needs authentication. After changing it, click Reconnect to Streamer.bot."
				value={password}
				onChange={(event: TextChange) => setPassword((settings.password = event.target.value))}
				onBlur={reconnect}
			/>
			<LunaTextSetting
				title="Request command"
				desc="Chat command used for song requests. Separate multiple commands with spaces or commas if you want aliases."
				value={command}
				onChange={(event: TextChange) => setCommand((settings.command = event.target.value.trim()))}
			/>
			<LunaTextSetting
				title="Moderator remove command"
				desc="Moderator/broadcaster-only command for removing a pending request by user/login or song title fragment."
				value={removeCommand}
				onChange={(event: TextChange) => setRemoveCommand((settings.removeCommand = event.target.value.trim()))}
			/>
			<LunaTextSetting
				title="Wrong song command"
				desc="Viewer command that removes only that viewer's latest pending request."
				value={wrongSongCommand}
				onChange={(event: TextChange) => setWrongSongCommand((settings.wrongSongCommand = event.target.value.trim()))}
			/>
			<LunaSwitchSetting
				title="Ignore shared chat guest messages"
				desc="Ignore commands that come from guest channels in Twitch shared chat / shared broadcast chats."
				checked={ignoreSharedChatGuestMessages}
				onChange={(_: SwitchChange, checked?: boolean) => setIgnoreSharedChatGuestMessages((settings.ignoreSharedChatGuestMessages = checked ?? false))}
			/>
			<LunaNumberSetting
				title="Max song length"
				desc="Maximum request duration in seconds. Set to 0 to disable this limit."
				min={0}
				max={7200}
				value={settings.maxDurationSeconds}
				onNumber={(seconds: number) => {
					settings.maxDurationSeconds = seconds;
				}}
			/>
			<LunaNumberSetting
				title="Max queued requests per user"
				desc="How many pending requests a single chatter can have. Set to 0 for no limit."
				min={0}
				max={25}
				value={settings.maxRequestsPerUser}
				onNumber={(count: number) => {
					settings.maxRequestsPerUser = count;
				}}
			/>
			<LunaSwitchSetting
				title="Send chat replies"
				desc="Reply in Twitch chat through Streamer.bot after a request succeeds or fails."
				checked={chatReplies}
				onChange={(_: SwitchChange, checked?: boolean) => setChatReplies((settings.chatReplies = checked ?? false))}
			/>
			<LunaSwitchSetting
				title="Allow duplicate requests"
				desc="Allow the same track to be requested while it is already queued."
				checked={allowDuplicates}
				onChange={(_: SwitchChange, checked?: boolean) => setAllowDuplicates((settings.allowDuplicates = checked ?? false))}
			/>
			<LunaSwitchSetting
				title="Auto-play when idle"
				desc="Start playback immediately if TIDAL has no active queue when the first request arrives."
				checked={autoPlayWhenIdle}
				onChange={(_: SwitchChange, checked?: boolean) => setAutoPlayWhenIdle((settings.autoPlayWhenIdle = checked ?? false))}
			/>
			<LunaSwitchSetting
				title="Log requests to a text file"
				desc="Append every accepted song request as Artist - Title, one line per request. Use the file later for a bracket fight. TidaLuna will ask for filesystem access the first time."
				checked={logRequestsToFile}
				onChange={(_: SwitchChange, checked?: boolean) => {
					const nextEnabled = checked ?? false;
					setLogRequestsToFile((settings.logRequestsToFile = nextEnabled));
					if (nextEnabled) void prepareRequestLog();
				}}
			/>
			<LunaTextSetting
				title="Request log file path"
				desc={
					resolvedRequestLogPath
						? `Leave empty to use Documents/tidaluna-song-requests.txt. Current file: ${resolvedRequestLogPath}`
						: "Leave empty to use Documents/tidaluna-song-requests.txt."
				}
				value={requestLogPath}
				onChange={(event: TextChange) => setRequestLogPath((settings.requestLogPath = event.target.value))}
				onBlur={() => {
					if (settings.logRequestsToFile) void prepareRequestLog();
				}}
			/>
			<LunaButtonSetting
				title="Choose request log file"
				desc="Pick where accepted song requests should be appended."
				onClick={() => {
					pickRequestLogPath()
						.then((filePath) => {
							if (filePath === undefined) return;
							setRequestLogPath((settings.requestLogPath = filePath));
							if (settings.logRequestsToFile) void prepareRequestLog();
						})
						.catch((error) => alert(`Could not choose the request log file: ${error instanceof Error ? error.message : String(error)}`));
				}}
			/>
			<LunaButtonSetting
				title="Use default request log path"
				desc="Clear the custom path and write to Documents/tidaluna-song-requests.txt."
				onClick={() => {
					setRequestLogPath((settings.requestLogPath = ""));
					if (settings.logRequestsToFile) void prepareRequestLog();
				}}
			/>
			<LunaButtonSetting
				title="Clear request log file"
				desc="Empty the current request log so the next stream or bracket starts from a blank list."
				onClick={() => {
					if (!confirm("Clear the song request log file?")) return;
					resetRequestLogFile()
						.then((filePath) => alert(`Cleared request log: ${filePath}`))
						.catch((error) => alert(`Could not clear the request log: ${error instanceof Error ? error.message : String(error)}`));
				}}
			/>
			<LunaButtonSetting title="Reconnect to Streamer.bot" desc="Reconnect after changing connection settings." onClick={reconnect} />
			<LunaButtonSetting
				title="Send test chat reply"
				desc="Send a test message through Streamer.bot using the configured bot account. If authentication is required, the popup will explain what to configure."
				onClick={() => {
					sendTestReply()
						.then(() => alert("Streamer.bot accepted the test chat reply request."))
						.catch((error) => alert(`Streamer.bot test chat reply failed: ${error instanceof Error ? error.message : String(error)}`));
				}}
			/>
		</LunaSettings>
	);
};
