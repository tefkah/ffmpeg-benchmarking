import { execFile as execFileCb } from "node:child_process";
import { join } from "node:path";
import { promisify } from "node:util";

export const exec = promisify(execFileCb);

export const ITERATIONS = Number(process.env.BENCH_ITERATIONS ?? 3);

const ROOT = join(import.meta.dirname, "..");
export const FIXTURES_DIR = join(ROOT, "fixtures");
export const TMP_DIR = join(ROOT, "tmp");

export const LONG_AUDIO = join(FIXTURES_DIR, "long.mp3");
export const SHORT_AUDIO = join(FIXTURES_DIR, "short.mp3");

export const tmpFile = (prefix: string, name: string) =>
	join(TMP_DIR, `${prefix}-${name}`);

export const BENCH_OPTIONS = {
	iterations: ITERATIONS,
	time: 0,
	warmupIterations: 0,
	warmupTime: 0,
} as const;

export const SHORT_DURATION_SEC = 60;
export const LONG_AUDIO_DURATION_SEC = 12000;
export const CHUNK_START_SEC = LONG_AUDIO_DURATION_SEC / 2;
export const CHUNK_DURATION_SEC = 180;
