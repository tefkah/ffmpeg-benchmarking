import {
	Decoder,
	Demuxer,
	Encoder,
	FilterAPI,
	Muxer,
	pipeline,
} from "node-av/api";
import {
	FF_ENCODER_LIBMP3LAME,
	FF_ENCODER_LIBOPUS,
	FF_ENCODER_PCM_S16LE,
} from "node-av/constants";
import { bench, describe } from "vitest";
import {
	BENCH_OPTIONS,
	CHUNK_DURATION_SEC,
	CHUNK_START_SEC,
	LONG_AUDIO,
	SHORT_AUDIO,
	SHORT_DURATION_SEC,
	tmpFile,
} from "../config.js";

const out = (name: string) => tmpFile("nav", name);

describe("node-av", () => {
	bench(
		"extract 3min chunk from middle",
		async () => {
			await using input = await Demuxer.open(LONG_AUDIO);
			const stream = input.audio()!;
			const tb = stream.timeBase;
			const endPts =
				(BigInt(CHUNK_START_SEC + CHUNK_DURATION_SEC) * BigInt(tb.den)) /
				BigInt(tb.num);

			await input.seek(CHUNK_START_SEC);

			await using output = await Muxer.open(out("chunk.mp3"), {
				input,
				startTime: CHUNK_START_SEC,
			});
			const idx = output.addStream(stream);

			for await (const pkt of input.packets(stream.index)) {
				if (!pkt) break;
				if (pkt.pts >= endPts) {
					pkt.free();
					break;
				}
				await output.writePacket(pkt, idx);
				pkt.free();
			}
		},
		BENCH_OPTIONS,
	);

	bench(
		"get duration",
		async () => {
			await using input = await Demuxer.open(LONG_AUDIO);
			void input.duration;
		},
		BENCH_OPTIONS,
	);

	bench(
		"convert to wav",
		async () => {
			await using input = await Demuxer.open(SHORT_AUDIO);
			const audioStream = input.audio()!;
			using decoder = await Decoder.create(audioStream);
			// pcm_s16le requires s16 sample format, mp3 decoder outputs fltp
			using filter = FilterAPI.create("aformat=sample_fmts=s16");
			using encoder = await Encoder.create(FF_ENCODER_PCM_S16LE, {
				decoder,
				filter,
			});
			await using output = await Muxer.open(out("converted.wav"), { input });
			const ctrl = pipeline(input, decoder, filter, encoder, output);
			await ctrl.completion;
		},
		BENCH_OPTIONS,
	);

	bench(
		"convert to opus",
		async () => {
			await using input = await Demuxer.open(SHORT_AUDIO);
			const audioStream = input.audio()!;
			using decoder = await Decoder.create(audioStream);
			// libopus only supports specific sample rates, 44100 is not one of them
			using filter = FilterAPI.create("aformat=sample_rates=48000");
			using encoder = await Encoder.create(FF_ENCODER_LIBOPUS, {
				decoder,
				filter,
			});
			await using output = await Muxer.open(out("converted.opus"), { input });
			const ctrl = pipeline(input, decoder, filter, encoder, output);
			await ctrl.completion;
		},
		BENCH_OPTIONS,
	);

	bench(
		"cut in half",
		async () => {
			await using input = await Demuxer.open(SHORT_AUDIO);
			const stream = input.audio()!;
			const tb = stream.timeBase;
			const halfPts =
				(BigInt(Math.floor(SHORT_DURATION_SEC / 2)) * BigInt(tb.den)) /
				BigInt(tb.num);

			await using output = await Muxer.open(out("half.mp3"), { input });
			const idx = output.addStream(stream);

			for await (const pkt of input.packets(stream.index)) {
				if (!pkt) break;
				if (pkt.pts >= halfPts) {
					pkt.free();
					break;
				}
				await output.writePacket(pkt, idx);
				pkt.free();
			}
		},
		BENCH_OPTIONS,
	);

	bench(
		"compress (low bitrate)",
		async () => {
			await using input = await Demuxer.open(SHORT_AUDIO);
			const audioStream = input.audio()!;
			using decoder = await Decoder.create(audioStream);
			using encoder = await Encoder.create(FF_ENCODER_LIBMP3LAME, {
				decoder,
				bitrate: "64k",
			});
			await using output = await Muxer.open(out("compressed.mp3"), { input });
			const ctrl = pipeline(input, decoder, encoder, output);
			await ctrl.completion;
		},
		BENCH_OPTIONS,
	);

	bench(
		"resample to 16kHz",
		async () => {
			await using input = await Demuxer.open(SHORT_AUDIO);
			const audioStream = input.audio()!;
			using decoder = await Decoder.create(audioStream);
			using filter = FilterAPI.create("aresample=16000");
			using encoder = await Encoder.create(FF_ENCODER_LIBMP3LAME, {
				decoder,
				filter,
			});
			await using output = await Muxer.open(out("resampled.mp3"), { input });
			const ctrl = pipeline(input, decoder, filter, encoder, output);
			await ctrl.completion;
		},
		BENCH_OPTIONS,
	);

	bench(
		"normalize volume",
		async () => {
			await using input = await Demuxer.open(SHORT_AUDIO);
			const audioStream = input.audio()!;
			using decoder = await Decoder.create(audioStream);
			// loudnorm outputs dbl at 192kHz, libmp3lame needs fltp at a standard rate
			using filter = FilterAPI.create(
				"loudnorm,aformat=sample_fmts=fltp:sample_rates=44100",
			);
			using encoder = await Encoder.create(FF_ENCODER_LIBMP3LAME, {
				decoder,
				filter,
			});
			await using output = await Muxer.open(out("normalized.mp3"), { input });
			const ctrl = pipeline(input, decoder, filter, encoder, output);
			await ctrl.completion;
		},
		BENCH_OPTIONS,
	);

	bench(
		"fade in/out",
		async () => {
			const fadeOutStart = SHORT_DURATION_SEC - 3;
			await using input = await Demuxer.open(SHORT_AUDIO);
			const audioStream = input.audio()!;
			using decoder = await Decoder.create(audioStream);
			using filter = FilterAPI.create(
				`afade=t=in:d=3,afade=t=out:st=${fadeOutStart}:d=3`,
			);
			using encoder = await Encoder.create(FF_ENCODER_LIBMP3LAME, {
				decoder,
				filter,
			});
			await using output = await Muxer.open(out("faded.mp3"), { input });
			const ctrl = pipeline(input, decoder, filter, encoder, output);
			await ctrl.completion;
		},
		BENCH_OPTIONS,
	);
});
