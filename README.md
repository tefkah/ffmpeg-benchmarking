# Benchmarking node ffmpeg libraries

Quick benchmark for node ffmpeg libraries.

Comparing `node-av`, `ffmpeg-stream` and raw `ffmpeg` CLI.

## Usage

```bash
pnpm bench
```

## Results

Ran on MacBook Pro M1 Max, 64GB RAM, ffmpeg 8.0.1

### bare cli

```bash
pnpm bench:cli
```

```
 ✓ src/bench/cli.bench.ts > cli (child_process) 7589ms
     name                                 hz       min       max      mean       p75       p99      p995      p999      rme  samples
   · extract 3min chunk from middle   5.2912    144.11    246.32    188.99    246.32    246.32    246.32    246.32  ±68.65%        3
   · get duration                    36.3119   24.7764   29.6262   27.5392   29.6262   29.6262   29.6262   29.6262  ±22.50%        3
   · convert to wav                  12.3223   69.0596   97.6048   81.1534   97.6048   97.6048   97.6048   97.6048  ±45.19%        3
   · convert to opus                  3.2303    295.65    328.99    309.57    328.99    328.99    328.99    328.99  ±13.92%        3
   · cut in half                     29.5576   30.2638   36.3202   33.8323   36.3202   36.3202   36.3202   36.3202  ±23.27%        3
   · compress (low bitrate)           3.8368    258.63    263.10    260.64    263.10    263.10    263.10    263.10   ±2.17%        3
   · resample to 16kHz                7.2252    134.74    142.08    138.41    142.08    142.08    142.08    142.08   ±6.58%        3
   · normalize volume                 0.8179  1,207.67  1,249.50  1,222.71  1,249.50  1,249.50  1,249.50  1,249.50   ±4.73%        3
   · fade in/out                      3.8057    255.80    275.88    262.77    275.88    275.88    275.88    275.88  ±10.74%        3
```

### ffmpeg-stream

```bash
pnpm bench:ffmpeg-stream
```

```
 ✓ src/bench/ffmpeg-stream.bench.ts > ffmpeg-stream 3350ms
     name                                 hz      min       max     mean       p75       p99      p995      p999       rme  samples
   · extract 3min chunk from middle   6.1041   130.48    219.29   163.82    219.29    219.29    219.29    219.29   ±73.34%        3
   · get duration                    30.9110  26.1519   44.7295  32.3509   44.7295   44.7295   44.7295   44.7295   ±82.32%        3
   · convert to wav                  22.3823  25.9576   79.2702  44.6781   79.2702   79.2702   79.2702   79.2702  ±166.77%        3
   · convert to opus                  7.5021  27.0015    341.60   133.30    341.60    341.60    341.60    341.60  ±336.23%        3
   · cut in half                     31.0417  28.7592   37.2084  32.2147   37.2084   37.2084   37.2084   37.2084   ±34.16%        3
   · compress (low bitrate)           9.0950  26.8043    275.68   109.95    275.68    275.68    275.68    275.68  ±324.29%        3
   · resample to 16kHz               15.2817  26.2482    143.76  65.4378    143.76    143.76    143.76    143.76  ±257.51%        3
   · normalize volume                 2.3570  27.0191  1,217.02   424.27  1,217.02  1,217.02  1,217.02  1,217.02  ±402.01%        3
   · fade in/out                      9.4781  25.9245    257.79   105.51    257.79    257.79    257.79    257.79  ±310.65%        3
```

### node-av

```bash
pnpm bench:node-av
```

```
 ✓ src/bench/node-av.bench.ts > node-av 23752ms
     name                                  hz       min       max      mean       p75       p99      p995      p999      rme  samples
   · extract 3min chunk from middle    2.4018    376.88    493.24    416.36    493.24    493.24    493.24    493.24  ±39.73%        3
   · get duration                    1,799.95    0.5084    0.6496    0.5556    0.6496    0.6496    0.6496    0.6496  ±36.41%        3
   · convert to wav                    2.4053    396.48    433.57    415.75    433.57    433.57    433.57    433.57  ±11.11%        3
   · convert to opus                   1.2900    761.48    800.09    775.22    800.09    800.09    800.09    800.09   ±6.92%        3
   · cut in half                      21.6280   45.0727   47.6527   46.2364   47.6527   47.6527   47.6527   47.6527   ±7.03%        3
   · compress (low bitrate)            0.8484  1,115.53  1,218.61  1,178.70  1,218.61  1,218.61  1,218.61  1,218.61  ±11.66%        3
   · resample to 16kHz                 1.1843    764.70  1,002.91    844.35  1,002.91  1,002.91  1,002.91  1,002.91  ±40.40%        3
   · normalize volume                  0.3648  2,696.50  2,785.24  2,740.89  2,785.24  2,785.24  2,785.24  2,785.24   ±4.02%        3
   · fade in/out                       0.6691  1,457.18  1,517.39  1,494.65  1,517.39  1,517.39  1,517.39  1,517.39   ±5.43%        3
```
