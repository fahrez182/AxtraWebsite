<p align="center">
  <img src="./public/icon.png" alt="Axtra MP" width="80" height="80" />
</p>

<h1 align="center">Axtra MP</h1>

<p align="center">
  Offline music player for Android 9+. Plays straight from your folders to your headphones or USB DAC.
</p>

<p align="center">
  <a href="https://github.com/fahrez182/AxtraWebsite/releases"><strong>Download APK</strong></a>
</p>

---

## What it does

- **Direct & Bit-perfect output** — Plays through Android's `DIRECT` AudioTrack path or talks straight to a USB DAC via `usbfs`, bypassing the system mixer. On phones without a `DIRECT` path, Axtra handles resampling itself (polyphase Kaiser sinc, flat to 20 kHz, ≥110 dB stopband).
- **Audio path readout** — Shows the actual active output path right under the seek bar, verified against Android or the connected DAC, plus audio chip info read from kernel drivers without root.
- **Lossless verification** — Scans 48 short slices across a track (~1 s) to check the real frequency spectrum and active bit depth, catching lossy transcodes, upsampled files, and padded 24-bit tracks instead of trusting file tags.
- **Layered DSP** — Per-song, per-device, and global EQ (flat curves skipped), bs2b Crossfeed, ISO 226:2003 Loudness, and a live soundstage visualizer. Turn everything off on a USB DAC to stay bit-perfect.
- **Synced lyrics & themes** — Letter-by-letter synced lyrics with Korean/Japanese romanization, 0.1 s offset nudging, image/HD clip sharing, and dynamic sky themes that follow the clock and track mood.
- **Private & offline** — No accounts, no ads, no analytics. Folder-based library and on-device mood/audio analysis.
- **Lab** — Low-latency Hear-through (~17 ms) to pipe ambient sound into your IEMs through a DAC, with speak-to-duck and Google Drive support in progress.

## Requirements

- Android 9 (API 28) or newer
- USB OTG support (optional, for direct USB DAC playback)

## License

Inter typeface is included under the [SIL Open Font License](./public/licenses/Inter-OFL.txt). Website by [ShirokamiRyzen](https://github.com/ShirokamiRyzen).
