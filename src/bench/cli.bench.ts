import { bench, describe } from "vitest";
import {
  exec,
  LONG_AUDIO,
  SHORT_AUDIO,
  tmpFile,
  BENCH_OPTIONS,
  SHORT_DURATION_SEC,
  CHUNK_START_SEC,
  CHUNK_DURATION_SEC,
} from "../config.js";

const out = (name: string) => tmpFile("cli", name);

describe("cli (child_process)", () => {
  bench(
    "extract 3min chunk from middle",
    async () => {
      await exec("ffmpeg", [
        "-y",
        "-ss",
        String(CHUNK_START_SEC),
        "-i",
        LONG_AUDIO,
        "-t",
        String(CHUNK_DURATION_SEC),
        "-c",
        "copy",
        out("chunk.mp3"),
      ]);
    },
    BENCH_OPTIONS,
  );

  bench(
    "get duration",
    async () => {
      const { stdout } = await exec("ffprobe", [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        LONG_AUDIO,
      ]);
      parseFloat(stdout);
    },
    BENCH_OPTIONS,
  );

  bench(
    "convert to wav",
    async () => {
      await exec("ffmpeg", [
        "-y",
        "-i",
        SHORT_AUDIO,
        "-c:a",
        "pcm_s16le",
        out("converted.wav"),
      ]);
    },
    BENCH_OPTIONS,
  );

  bench(
    "convert to opus",
    async () => {
      await exec("ffmpeg", [
        "-y",
        "-i",
        SHORT_AUDIO,
        "-c:a",
        "libopus",
        out("converted.opus"),
      ]);
    },
    BENCH_OPTIONS,
  );

  bench(
    "cut in half",
    async () => {
      const half = SHORT_DURATION_SEC / 2;
      await exec("ffmpeg", [
        "-y",
        "-i",
        SHORT_AUDIO,
        "-t",
        String(half),
        "-c",
        "copy",
        out("half.mp3"),
      ]);
    },
    BENCH_OPTIONS,
  );

  bench(
    "compress (low bitrate)",
    async () => {
      await exec("ffmpeg", [
        "-y",
        "-i",
        SHORT_AUDIO,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "64k",
        out("compressed.mp3"),
      ]);
    },
    BENCH_OPTIONS,
  );

  bench(
    "resample to 16kHz",
    async () => {
      await exec("ffmpeg", [
        "-y",
        "-i",
        SHORT_AUDIO,
        "-ar",
        "16000",
        "-c:a",
        "libmp3lame",
        out("resampled.mp3"),
      ]);
    },
    BENCH_OPTIONS,
  );

  bench(
    "normalize volume",
    async () => {
      await exec("ffmpeg", [
        "-y",
        "-i",
        SHORT_AUDIO,
        "-af",
        "loudnorm",
        "-c:a",
        "libmp3lame",
        out("normalized.mp3"),
      ]);
    },
    BENCH_OPTIONS,
  );

  bench(
    "fade in/out",
    async () => {
      const fadeOut = SHORT_DURATION_SEC - 3;
      await exec("ffmpeg", [
        "-y",
        "-i",
        SHORT_AUDIO,
        "-af",
        `afade=t=in:d=3,afade=t=out:st=${fadeOut}:d=3`,
        "-c:a",
        "libmp3lame",
        out("faded.mp3"),
      ]);
    },
    BENCH_OPTIONS,
  );
});
