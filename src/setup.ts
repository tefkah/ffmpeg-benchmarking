import { execFile as execFileCb } from "node:child_process";
import { access, mkdir, rm } from "node:fs/promises";
import { promisify } from "node:util";

const execFile = promisify(execFileCb);

const ROOT = new URL("..", import.meta.url).pathname;
const FIXTURES_DIR = `${ROOT}fixtures`;
const TMP_DIR = `${ROOT}tmp`;
const LONG_AUDIO = `${FIXTURES_DIR}/long.mp3`;
const SHORT_AUDIO = `${FIXTURES_DIR}/short.mp3`;

const exists = async (path: string): Promise<boolean> => {
	try {
		await access(path);
		return true;
	} catch {
		return false;
	}
};

export async function setup() {
	await mkdir(FIXTURES_DIR, { recursive: true });
	await mkdir(TMP_DIR, { recursive: true });

	if (!(await exists(LONG_AUDIO))) {
		console.log("generating long.mp3 (10min pink noise)...");
		await execFile("ffmpeg", [
			"-f",
			"lavfi",
			"-i",
			"anoisesrc=d=12000:c=pink:r=44100:a=0.5",
			"-c:a",
			"libmp3lame",
			"-b:a",
			"192k",
			LONG_AUDIO,
		]);
	}

	if (!(await exists(SHORT_AUDIO))) {
		console.log("generating short.mp3 (60s pink noise)...");
		await execFile("ffmpeg", [
			"-f",
			"lavfi",
			"-i",
			"anoisesrc=d=60:c=pink:r=44100:a=0.5",
			"-c:a",
			"libmp3lame",
			"-b:a",
			"192k",
			SHORT_AUDIO,
		]);
	}
}

export async function teardown() {
	await rm(TMP_DIR, { recursive: true, force: true });
}
