# Promo video

Scripts to build, score, render, and check the 30-second 1080p promo video on macOS (requires Python 3, Swift, `ffmpeg`, and Bloodshot).

## Files

- `build-promo-video.py`: reads `src/config/theme.json` and live screenshots to generate a 900-frame Bloodshot v1 JSON project and optionally render an MP4.
- `generate-promo-music.py`: generates a 30-second 48 kHz stereo instrumental WAV track.
- `render-promo-video.swift`: renders frames from the JSON project using CoreGraphics and CoreText.

## Usage

1. Save live screenshots (`desktop-storefront.png`, `desktop-pdp-clean.png`, `desktop-pdp-cart.png`, `tablet-storefront.png`, `mobile-storefront.png`, `mobile-pdp.png`) in a captures folder.
2. Run `python3 docs/promo-video/build-promo-video.py --captures <dir> --out <project.json> --render <out.mp4> --keep-frames <frames-dir>`. This also runs `generate-promo-music.py`.
3. Validate the timeline with `bloodshot project validate <project.json>`.
4. Run flash and picture-health QA with `bloodshot qa --frames <frames-dir> --fps 30 --strict-health --json`.
5. Run audio QA on a generated WAV track with `bloodshot qa --audio <track.wav> --json`.
