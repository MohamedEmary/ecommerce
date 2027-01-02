#!/usr/bin/env python3
"""Generate and optionally render a deterministic 30-second Bloodshot promo video."""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
THEME_PATH = ROOT / "src" / "config" / "theme.json"
SWIFT_RENDERER = Path(__file__).resolve().parent / "render-promo-video.swift"
MUSIC_GENERATOR = Path(__file__).resolve().parent / "generate-promo-music.py"
DEFAULT_CAPTURES = ROOT / "captures"
FPS = 30
WIDTH = 1920
HEIGHT = 1080
TOTAL_FRAMES = 900


def even_rect(x: int, y: int, w: int, h: int) -> list[int]:
    return [x - (x % 2), y - (y % 2), w - (w % 2), h - (h % 2)]


def fade_keys(
    duration: int,
    fade_in: int = 12,
    fade_out: int = 12,
    start_value: float = 0.0,
    end_value: float = 0.0,
) -> list[dict[str, object]]:
    keys: list[dict[str, object]] = []
    if fade_in > 0:
        keys.append({"at": 0, "value": start_value, "ease": "bezier", "bezier": [0.16, 1, 0.3, 1]})
        keys.append({"at": min(fade_in, duration), "value": 1, "ease": "hold"})
    else:
        keys.append({"at": 0, "value": 1, "ease": "hold"})

    if fade_out > 0:
        hold_end = max(min(fade_in, duration) + 1, duration - fade_out)
        if hold_end > keys[-1]["at"]:
            keys.append({"at": hold_end, "value": 1, "ease": "smooth"})
        keys.append({"at": duration, "value": end_value})
    else:
        if keys[-1]["at"] < duration:
            keys.append({"at": duration, "value": 1})
    return keys


def drift_keys(
    duration: int,
    offset: float = 18.0,
    settle: int = 18,
    drift_end: float = -4.0,
) -> list[dict[str, object]]:
    settle_at = min(settle, max(1, duration - 1))
    return [
        {"at": 0, "value": offset, "ease": "bezier", "bezier": [0.16, 1, 0.3, 1]},
        {"at": settle_at, "value": 0, "ease": "linear"},
        {"at": duration, "value": drift_end},
    ]


def scale_keys(duration: int, start: float = 1.0, end: float = 1.03) -> list[dict[str, object]]:
    return [
        {"at": 0, "value": start, "ease": "linear"},
        {"at": duration, "value": end},
    ]


def build_project(theme: dict[str, object], captures_dir: Path, out_dir: Path) -> dict[str, object]:
    colors = theme["colors"]
    assert isinstance(colors, dict)
    brand_name = str(theme["brandName"])
    tagline = str(theme["tagline"])

    primary = str(colors["primary"])
    bg = str(colors["background"])
    card = str(colors["card"])
    border = str(colors["border"])
    ink = str(colors["foreground"])
    ink2 = str(colors["secondaryForeground"])
    muted = str(colors["muted"])
    muted_fg = str(colors["mutedForeground"])
    soft = str(colors["primarySoft"])
    soft_border = str(colors["primarySoftBorder"])

    def rel_cap(filename: str) -> str:
        return os.path.relpath((captures_dir / filename).resolve(), out_dir.resolve())

    media: dict[str, object] = {
        "desktop_storefront": rel_cap("desktop-storefront.png"),
        "desktop_pdp_clean": rel_cap("desktop-pdp-clean.png"),
        "desktop_pdp_cart": rel_cap("desktop-pdp-cart.png"),
        "tablet_storefront": rel_cap("tablet-storefront.png"),
        "mobile_storefront": rel_cap("mobile-storefront.png"),
        "mobile_pdp": rel_cap("mobile-pdp.png"),
    }
    clips: list[dict[str, object]] = []
    # Auto-assign non-overlapping tracks by checking end times.
    track_ends: dict[int, int] = {}

    def pick_track(at: int, duration: int, min_track: int = 0) -> int:
        t = min_track
        while track_ends.get(t, -1) > at:
            t += 1
        track_ends[t] = at + duration
        return t

    def add_solid(
        clip_id: str,
        color: str,
        track: int,
        at: int,
        duration: int,
        rect: list[int] | None = None,
        radius: int = 0,
        opacity: float | list[dict[str, object]] = 1,
        transform_extra: dict[str, object] | None = None,
    ) -> None:
        src_id = f"gen_{clip_id}"
        spec: dict[str, object] = {"type": "solid", "color": color}
        if radius > 0:
            spec["radius"] = radius
        media[src_id] = spec
        clip: dict[str, object] = {
            "id": clip_id,
            "track": pick_track(at, duration, min_track=track),
            "src": src_id,
            "at": at,
            "in": 0,
            "duration": duration,
        }
        if rect is not None:
            clip["rect"] = even_rect(*rect)
        transform: dict[str, object] = {}
        if opacity != 1:
            transform["opacity"] = opacity
        if transform_extra:
            transform.update(transform_extra)
        if transform:
            clip["transform"] = transform
        clips.append(clip)

    def add_text(
        clip_id: str,
        text: str,
        track: int,
        at: int,
        duration: int,
        rect: list[int],
        size: int,
        color: str,
        weight: str = "bold",
        align: str = "left",
        fade_in: int = 12,
        fade_out: int = 12,
        start_opacity: float = 0.0,
        ty_offset: float = 16.0,
        ty_drift_end: float = -3.0,
    ) -> None:
        src_id = f"gen_{clip_id}"
        media[src_id] = {
            "type": "text",
            "text": text,
            "size": size,
            "color": color,
            "weight": weight,
            "align": align,
        }
        clips.append(
            {
                "id": clip_id,
                "track": pick_track(at, duration, min_track=track),
                "src": src_id,
                "at": at,
                "in": 0,
                "duration": duration,
                "rect": even_rect(*rect),
                "transform": {
                    "opacity": fade_keys(duration, fade_in=fade_in, fade_out=fade_out, start_value=start_opacity),
                    "ty": drift_keys(duration, offset=ty_offset, settle=18, drift_end=ty_drift_end),
                },
            }
        )

    def add_image(
        clip_id: str,
        src_key: str,
        track: int,
        at: int,
        duration: int,
        rect: list[int],
        fit: str = "contain",
        scale_start: float = 1.0,
        scale_end: float = 1.03,
        fade_in: int = 12,
        fade_out: int = 12,
        transform_extra: dict[str, object] | None = None,
    ) -> None:
        transform: dict[str, object] = {
            "opacity": fade_keys(duration, fade_in=fade_in, fade_out=fade_out),
            "scale_x": scale_keys(duration, scale_start, scale_end),
            "scale_y": scale_keys(duration, scale_start, scale_end),
        }
        if transform_extra:
            transform.update(transform_extra)
        clips.append(
            {
                "id": clip_id,
                "track": pick_track(at, duration, min_track=track),
                "src": src_key,
                "at": at,
                "in": 0,
                "duration": duration,
                "rect": even_rect(*rect),
                "fit": fit,
                "transform": transform,
            }
        )

    # Scene 1: Brand Reveal on warm light paper (0..120 = 4.0s)
    add_solid("s1_bg", bg, 0, 0, 120)
    add_solid(
        "s1_tint_strip",
        muted,
        1,
        0,
        120,
        rect=[1380, 0, 540, 1080],
        opacity=fade_keys(120, fade_in=0, fade_out=12),
        transform_extra={"tx": drift_keys(120, offset=24, settle=28, drift_end=-12)},
    )
    add_solid(
        "s1_accent_block",
        primary,
        2,
        0,
        120,
        rect=[1460, 320, 340, 340],
        radius=48,
        opacity=fade_keys(120, fade_in=0, fade_out=12),
        transform_extra={
            "scale_x": scale_keys(120, 0.96, 1.04),
            "scale_y": scale_keys(120, 0.96, 1.04),
        },
    )
    add_text(
        "s1_accent_monogram",
        f"{brand_name[:1]}.",
        3,
        0,
        120,
        [1460, 392, 340, 210],
        164,
        card,
        "bold",
        "center",
        fade_in=0,
        fade_out=12,
        ty_offset=10,
        ty_drift_end=-4,
    )
    add_solid(
        "s1_accent_bar",
        primary,
        2,
        0,
        120,
        rect=[160, 326, 108, 8],
        radius=4,
        opacity=fade_keys(120, fade_in=0, fade_out=12),
        transform_extra={"scale_x": scale_keys(120, 0.92, 1.08)},
    )
    add_text(
        "s1_kicker",
        "CURATED E-COMMERCE STOREFRONT",
        3,
        0,
        120,
        [160, 358, 960, 42],
        24,
        primary,
        "bold",
        fade_in=0,
        fade_out=12,
        ty_offset=8,
        ty_drift_end=-3,
    )
    add_text(
        "s1_title",
        f"{brand_name}.",
        4,
        0,
        120,
        [160, 412, 1120, 196],
        164,
        ink,
        "bold",
        fade_in=0,
        fade_out=12,
        ty_offset=18,
        ty_drift_end=-4,
    )
    add_text(
        "s1_tagline",
        tagline,
        5,
        8,
        112,
        [160, 622, 1060, 68],
        42,
        ink2,
        "regular",
        fade_in=12,
        fade_out=12,
        ty_offset=18,
        ty_drift_end=-4,
    )
    add_solid(
        "s1_pill_border",
        soft_border,
        2,
        12,
        108,
        rect=[158, 728, 628, 56],
        radius=28,
        opacity=fade_keys(108, fade_in=12, fade_out=12),
        transform_extra={"ty": drift_keys(108, offset=14, settle=18, drift_end=-2)},
    )
    add_solid(
        "s1_pill_fill",
        soft,
        3,
        12,
        108,
        rect=[160, 730, 624, 52],
        radius=26,
        opacity=fade_keys(108, fade_in=12, fade_out=12),
        transform_extra={"ty": drift_keys(108, offset=14, settle=18, drift_end=-2)},
    )
    add_text(
        "s1_pill_text",
        "REACT 19  ·  TYPESCRIPT 7  ·  TAILWIND V4  ·  SHADCN/UI",
        4,
        12,
        108,
        [184, 743, 576, 30],
        18,
        primary,
        "bold",
        "center",
        fade_in=12,
        fade_out=12,
        ty_offset=14,
        ty_drift_end=-2,
    )

    # Scene 2: Desktop Storefront (120..300 = 6.0s), exact 1425x900 aspect inside [300, 166, 1320, 834]
    add_solid("s2_bg", bg, 0, 120, 180)
    add_solid(
        "s2_bar",
        primary,
        1,
        120,
        180,
        rect=[286, 52, 48, 6],
        radius=3,
        opacity=fade_keys(180, fade_in=12, fade_out=12),
        transform_extra={"scale_x": scale_keys(180, 0.94, 1.06)},
    )
    add_text(
        "s2_kicker",
        "01  ·  CURATED STOREFRONT & CRO LAYOUT",
        2,
        120,
        180,
        [350, 40, 1100, 34],
        20,
        primary,
        "bold",
        fade_in=12,
        fade_out=12,
        ty_offset=8,
        ty_drift_end=-2,
    )
    add_text(
        "s2_sub",
        "Distinct hero picks, category discovery, and instant filter sorting",
        3,
        124,
        176,
        [286, 78, 1348, 48],
        34,
        ink,
        "bold",
        fade_in=12,
        fade_out=12,
        ty_offset=12,
        ty_drift_end=-2,
    )
    add_solid("s2_frame", border, 1, 120, 180, rect=[286, 152, 1348, 862], radius=22, opacity=fade_keys(180, 12, 12))
    add_solid("s2_frame_in", card, 2, 120, 180, rect=[290, 156, 1340, 854], radius=18, opacity=fade_keys(180, 12, 12))
    add_image("s2_img", "desktop_storefront", 4, 120, 180, rect=[300, 166, 1320, 834], fit="cover", scale_start=1.0, scale_end=1.03, fade_in=14, fade_out=12)

    # Scene 3: Clean PDP -> Cart Drawer crossfade (300..480 = 6.0s)
    add_solid("s3_bg", bg, 0, 300, 180)
    add_solid(
        "s3_bar",
        primary,
        1,
        300,
        180,
        rect=[286, 52, 48, 6],
        radius=3,
        opacity=fade_keys(180, fade_in=12, fade_out=12),
        transform_extra={"scale_x": scale_keys(180, 0.94, 1.06)},
    )
    add_text(
        "s3_kicker",
        "02  ·  STICKY BUY BOX & SLIDE-OVER BAG",
        2,
        300,
        180,
        [350, 40, 1100, 34],
        20,
        primary,
        "bold",
        fade_in=12,
        fade_out=12,
        ty_offset=8,
        ty_drift_end=-2,
    )
    add_text(
        "s3_sub",
        "Embla gallery, free-shipping progress bar, and distinct upsells",
        3,
        304,
        176,
        [286, 78, 1348, 48],
        34,
        ink,
        "bold",
        fade_in=12,
        fade_out=12,
        ty_offset=12,
        ty_drift_end=-2,
    )
    add_solid("s3_frame", border, 1, 300, 180, rect=[286, 152, 1348, 862], radius=22, opacity=fade_keys(180, 12, 12))
    add_solid("s3_frame_in", card, 2, 300, 180, rect=[290, 156, 1340, 854], radius=18, opacity=fade_keys(180, 12, 12))
    add_image("s3_pdp_clean", "desktop_pdp_clean", 4, 300, 102, rect=[300, 166, 1320, 834], fit="cover", scale_start=1.0, scale_end=1.025, fade_in=12, fade_out=18)
    add_image("s3_pdp_cart", "desktop_pdp_cart", 5, 384, 96, rect=[300, 166, 1320, 834], fit="cover", scale_start=1.0, scale_end=1.025, fade_in=18, fade_out=12)

    # Scene 4: Responsive Showcase (480..660 = 6.0s), exact aspect ratios centered on 1920px canvas
    add_solid("s4_bg", bg, 0, 480, 180)
    add_solid(
        "s4_bar",
        primary,
        1,
        480,
        180,
        rect=[230, 52, 48, 6],
        radius=3,
        opacity=fade_keys(180, fade_in=12, fade_out=12),
        transform_extra={"scale_x": scale_keys(180, 0.94, 1.06)},
    )
    add_text(
        "s4_kicker",
        "03  ·  RESPONSIVE ACROSS EVERY SCREEN",
        2,
        480,
        180,
        [294, 40, 1200, 34],
        20,
        primary,
        "bold",
        fade_in=12,
        fade_out=12,
        ty_offset=8,
        ty_drift_end=-2,
    )
    add_text(
        "s4_sub",
        "Zero overflow on desktop, tablet, and mobile viewports",
        3,
        484,
        176,
        [230, 78, 1460, 48],
        34,
        ink,
        "bold",
        fade_in=12,
        fade_out=12,
        ty_offset=12,
        ty_drift_end=-2,
    )
    s4_tab_drift = {"ty": drift_keys(180, offset=18, settle=22, drift_end=-24)}
    s4_m1_drift = {"ty": drift_keys(168, offset=22, settle=22, drift_end=-20)}
    s4_m2_drift = {"ty": drift_keys(156, offset=26, settle=22, drift_end=-28)}
    add_solid("s4_tab_frame", border, 1, 480, 180, rect=[230, 170, 602, 808], radius=24, opacity=fade_keys(180, 12, 12), transform_extra=s4_tab_drift)
    add_image("s4_tab_img", "tablet_storefront", 2, 480, 180, rect=[244, 184, 574, 780], fit="cover", scale_start=1.0, scale_end=1.06, fade_in=14, fade_out=12, transform_extra=s4_tab_drift)
    add_solid("s4_m1_frame", border, 1, 492, 168, rect=[888, 170, 374, 808], radius=28, opacity=fade_keys(168, 12, 12), transform_extra=s4_m1_drift)
    add_image("s4_m1_img", "mobile_storefront", 2, 492, 168, rect=[902, 184, 346, 780], fit="cover", scale_start=1.0, scale_end=1.06, fade_in=14, fade_out=12, transform_extra=s4_m1_drift)
    add_solid("s4_m2_frame", border, 1, 504, 156, rect=[1318, 170, 374, 808], radius=28, opacity=fade_keys(156, 12, 12), transform_extra=s4_m2_drift)
    add_image("s4_m2_img", "mobile_pdp", 2, 504, 156, rect=[1332, 184, 346, 780], fit="cover", scale_start=1.0, scale_end=1.06, fade_in=14, fade_out=12, transform_extra=s4_m2_drift)

    # Scene 5: Modern Engineering Stack on warm light surface (660..795 = 4.5s)
    add_solid("s5_bg", bg, 0, 660, 135)
    add_solid(
        "s5_bar",
        primary,
        1,
        660,
        135,
        rect=[160, 236, 72, 6],
        radius=3,
        opacity=fade_keys(135, fade_in=12, fade_out=12),
        transform_extra={"scale_x": scale_keys(135, 0.92, 1.08)},
    )
    add_text(
        "s5_kicker",
        "04  ·  MODERN ENGINEERING STACK",
        2,
        660,
        135,
        [252, 224, 1000, 34],
        20,
        primary,
        "bold",
        fade_in=12,
        fade_out=12,
        ty_offset=8,
        ty_drift_end=-2,
    )
    add_text(
        "s5_title",
        "Built for speed, safety & reuse.",
        3,
        664,
        131,
        [160, 276, 1500, 92],
        68,
        ink,
        "bold",
        fade_in=12,
        fade_out=12,
        ty_offset=18,
        ty_drift_end=-4,
    )

    stack_cards = [
        ("s5_c1", 160, 668, 127, "React 19 Compiler", "Tailwind v4  ·  shadcn/ui\nEmbla Carousel  ·  Lucide"),
        ("s5_c2", 710, 674, 121, "Pure Rust Tooling", "Vite 8 + oxc-transform-react\noxlint  ·  oxfmt  ·  tsrs"),
        ("s5_c3", 1260, 680, 115, "Hardened & Tested", "Zod v4  ·  Reverse Proxy\n48 Vitest Suites  ·  0 Vulns"),
    ]
    for cid, cx, cat, cdur, ctitle, csub in stack_cards:
        drift = {"ty": drift_keys(cdur, offset=18, settle=18, drift_end=-5)}
        add_solid(f"{cid}_border", border, 1, cat, cdur, rect=[cx - 2, 428, 504, 228], radius=22, opacity=fade_keys(cdur, 12, 12), transform_extra=drift)
        add_solid(cid, card, 2, cat, cdur, rect=[cx, 430, 500, 224], radius=20, opacity=fade_keys(cdur, 12, 12), transform_extra=drift)
        add_solid(f"{cid}_top", primary, 3, cat, cdur, rect=[cx + 36, 466, 56, 6], radius=3, opacity=fade_keys(cdur, 12, 12), transform_extra=drift)
        add_text(f"{cid}_t", ctitle, 4, cat, cdur, [cx + 36, 492, 428, 48], 34, ink, "bold", fade_in=12, fade_out=12, ty_offset=18, ty_drift_end=-5)
        add_text(f"{cid}_s", csub, 5, cat, cdur, [cx + 36, 550, 428, 76], 23, ink2, "regular", fade_in=12, fade_out=12, ty_offset=18, ty_drift_end=-5)

    add_solid(
        "s5_pill_border",
        soft_border,
        1,
        686,
        109,
        rect=[158, 718, 824, 58],
        radius=29,
        opacity=fade_keys(109, 12, 12),
        transform_extra={"ty": drift_keys(109, offset=14, settle=18, drift_end=-3)},
    )
    add_solid(
        "s5_pill_fill",
        soft,
        2,
        686,
        109,
        rect=[160, 720, 820, 54],
        radius=27,
        opacity=fade_keys(109, 12, 12),
        transform_extra={"ty": drift_keys(109, offset=14, settle=18, drift_end=-3)},
    )
    add_text(
        "s5_theme",
        "1-file theming via src/config/theme.json  →  Code  ·  Favicon  ·  Video",
        3,
        686,
        109,
        [184, 734, 772, 32],
        21,
        primary,
        "bold",
        "center",
        fade_in=12,
        fade_out=12,
        ty_offset=14,
        ty_drift_end=-3,
    )

    # Scene 6: Outro CTA on bright warm paper ending crisp at frame 899 (795..900 = 3.5s)
    add_solid("s6_bg", bg, 0, 795, 105)
    add_solid(
        "s6_top_bar",
        primary,
        1,
        795,
        105,
        rect=[860, 316, 200, 8],
        radius=4,
        opacity=fade_keys(105, fade_in=12, fade_out=0),
        transform_extra={"scale_x": scale_keys(105, 0.88, 1.08)},
    )
    add_text(
        "s6_title",
        f"{brand_name}.",
        2,
        795,
        105,
        [260, 348, 1400, 196],
        164,
        ink,
        "bold",
        "center",
        fade_in=12,
        fade_out=0,
        ty_offset=18,
        ty_drift_end=-4,
    )
    add_text(
        "s6_sub",
        "Explore the live storefront & source code",
        3,
        801,
        99,
        [360, 560, 1200, 54],
        34,
        ink2,
        "regular",
        "center",
        fade_in=12,
        fade_out=0,
        ty_offset=14,
        ty_drift_end=-3,
    )
    add_solid(
        "s6_btn",
        primary,
        2,
        806,
        94,
        rect=[640, 646, 640, 68],
        radius=34,
        opacity=fade_keys(94, fade_in=12, fade_out=0),
        transform_extra={
            "scale_x": scale_keys(94, 0.96, 1.02),
            "ty": drift_keys(94, offset=12, settle=16, drift_end=-2),
        },
    )
    add_text(
        "s6_url",
        "github.com/MohamedEmary/ecommerce",
        3,
        806,
        94,
        [660, 665, 600, 34],
        24,
        card,
        "bold",
        "center",
        fade_in=12,
        fade_out=0,
        ty_offset=12,
        ty_drift_end=-2,
    )
    add_text(
        "s6_live",
        "ecommerce-nine-ivory-88.vercel.app",
        4,
        812,
        88,
        [360, 742, 1200, 38],
        22,
        muted_fg,
        "regular",
        "center",
        fade_in=12,
        fade_out=0,
        ty_offset=10,
        ty_drift_end=-2,
    )

    return {
        "version": 1,
        "rate": str(FPS),
        "size": [WIDTH, HEIGHT],
        "media": media,
        "markers": {
            "intro": 0,
            "storefront": 120,
            "pdp_cart": 300,
            "responsive": 480,
            "stack": 660,
            "outro": 795,
        },
        "clips": clips,
    }


def render_mp4(project_path: Path, out_mp4: Path, keep_frames: Path | None) -> None:
    tmp_dir = Path(tempfile.mkdtemp(prefix="kairo-promo-"))
    bin_path = tmp_dir / "render-promo"
    frames_dir = keep_frames.resolve() if keep_frames else tmp_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    music_wav = tmp_dir / "music.wav"

    try:
        subprocess.run(["swiftc", "-O", str(SWIFT_RENDERER), "-o", str(bin_path)], check=True)
        subprocess.run([str(bin_path), str(project_path), str(frames_dir)], check=True)
        subprocess.run(["python3", str(MUSIC_GENERATOR), "--out", str(music_wav)], check=True)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-framerate",
                str(FPS),
                "-i",
                str(frames_dir / "f%04d.png"),
                "-i",
                str(music_wav),
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-crf",
                "20",
                "-c:a",
                "aac",
                "-b:a",
                "160k",
                "-shortest",
                "-movflags",
                "+faststart",
                str(out_mp4),
            ],
            check=True,
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build and optionally render the 30s promo video.")
    parser.add_argument("--captures", type=Path, default=DEFAULT_CAPTURES, help="Directory with live PNG captures.")
    parser.add_argument("--out", type=Path, default=ROOT / "promo-project.json", help="Output Bloodshot JSON path.")
    parser.add_argument("--render", type=Path, help="Optional output MP4 path rendered via Swift CoreGraphics + ffmpeg.")
    parser.add_argument("--keep-frames", type=Path, help="Optional directory to keep rendered PNG frames for bloodshot qa.")
    args = parser.parse_args()

    theme = json.loads(THEME_PATH.read_text(encoding="utf-8"))
    project = build_project(theme, args.captures, args.out.parent)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(project, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {args.out} ({len(project['clips'])} clips, {TOTAL_FRAMES} frames / 30s @ {FPS}fps)")

    if args.render:
        render_mp4(args.out, args.render, args.keep_frames)
        print(f"Rendered {args.render}")


if __name__ == "__main__":
    main()
