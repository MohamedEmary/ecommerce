# Scripts

## Theme sync

Run `pnpm theme:sync` to read `src/config/theme.json` and regenerate:

- `src/styles/theme-tokens.css`
- `src/assets/favicon.svg`

## Promo video

These commands generate and check the 30-second promo video on macOS (requires Python 3, Swift, `ffmpeg`, and Bloodshot):

1. Save live screenshots (`desktop-storefront.png`, `desktop-pdp-clean.png`, `desktop-pdp-cart.png`, `tablet-storefront.png`, `mobile-storefront.png`, `mobile-pdp.png`) in a captures folder.
2. Run `python3 scripts/build-promo-video.py --captures <dir> --out <project.json> --render <out.mp4> --keep-frames <frames-dir>`. This also runs `scripts/generate-promo-music.py` to generate the 30-second instrumental track.
3. Validate the timeline with `bloodshot project validate <project.json>`.
4. Run flash and picture-health QA with `bloodshot qa --frames <frames-dir> --fps 30 --strict-health --json`.
5. Run audio QA on a generated WAV track with `bloodshot qa --audio <track.wav> --json`.
