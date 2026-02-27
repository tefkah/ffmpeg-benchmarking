import { bench, describe } from "vitest";
import { Converter } from "ffmpeg-stream";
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

const out = (name: string) => tmpFile("ffs", name);

describe("ffmpeg-stream", () => {
  bench(
    "extract 3min chunk from middle",
    async () => {
      const converter = new Converter();
      converter.createInputFromFile(LONG_AUDIO, { ss: CHUNK_START_SEC });
      converter.createOutputToFile(out("chunk.mp3"), {
        t: CHUNK_DURATION_SEC,
        c: "copy",
      });
      await converter.run();
    },
    BENCH_OPTIONS,
  );

  bench(
    "get duration",
    async () => {
      // ffmpeg-stream has no duration/probe api, falls back to ffprobe cli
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
      const converter = new Converter();
      converter.createInputFromFile(SHORT_AUDIO);
      converter.createOutputToFile(out("converted.wav"), {
        "c:a": "pcm_s16le",
      });
      await converter.run();
    },
    BENCH_OPTIONS,
  );

  bench(
    "convert to opus",
    async () => {
      const converter = new Converter();
      converter.createInputFromFile(SHORT_AUDIO);
      converter.createOutputToFile(out("converted.opus"), {
        "c:a": "libopus",
      });
      await converter.run();
    },
    BENCH_OPTIONS,
  );

  bench(
    "cut in half",
    async () => {
      const half = SHORT_DURATION_SEC / 2;
      const converter = new Converter();
      converter.createInputFromFile(SHORT_AUDIO);
      converter.createOutputToFile(out("half.mp3"), {
        t: half,
        c: "copy",
      });
      await converter.run();
    },
    BENCH_OPTIONS,
  );

  bench(
    "compress (low bitrate)",
    async () => {
      const converter = new Converter();
      converter.createInputFromFile(SHORT_AUDIO);
      converter.createOutputToFile(out("compressed.mp3"), {
        "c:a": "libmp3lame",
        "b:a": "64k",
      });
      await converter.run();
    },
    BENCH_OPTIONS,
  );

  bench(
    "resample to 16kHz",
    async () => {
      const converter = new Converter();
      converter.createInputFromFile(SHORT_AUDIO);
      converter.createOutputToFile(out("resampled.mp3"), {
        ar: 16000,
        "c:a": "libmp3lame",
      });
      await converter.run();
    },
    BENCH_OPTIONS,
  );

  bench(
    "normalize volume",
    async () => {
      const converter = new Converter();
      converter.createInputFromFile(SHORT_AUDIO);
      converter.createOutputToFile(out("normalized.mp3"), {
        af: "loudnorm",
        "c:a": "libmp3lame",
      });
      await converter.run();
    },
    BENCH_OPTIONS,
  );

  bench(
    "fade in/out",
    async () => {
      const fadeOut = SHORT_DURATION_SEC - 3;
      const converter = new Converter();
      converter.createInputFromFile(SHORT_AUDIO);
      converter.createOutputToFile(out("faded.mp3"), {
        af: `afade=t=in:d=3,afade=t=out:st=${fadeOut}:d=3`,
        "c:a": "libmp3lame",
      });
      await converter.run();
    },
    BENCH_OPTIONS,
  );
});
