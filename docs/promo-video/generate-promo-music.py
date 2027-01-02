#!/usr/bin/env python3
"""Generate a deterministic 30-second instrumental background track (48kHz stereo WAV)."""

from __future__ import annotations

import argparse
import math
import random
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 48000
DURATION_S = 30.0
TOTAL_SAMPLES = int(SAMPLE_RATE * DURATION_S)
TWO_PI = 2.0 * math.pi


def midi_to_hz(note: float) -> float:
    return 440.0 * (2.0 ** ((note - 69.0) / 12.0))


def smoothstep(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return x * x * (3.0 - 2.0 * x)


def generate_track(out_path: Path, seed: int = 2026) -> None:
    rng = random.Random(seed)
    left = [0.0] * TOTAL_SAMPLES
    right = [0.0] * TOTAL_SAMPLES

    # Chord timeline aligned to video scenes: (start_s, end_s, pad_midi, bass_midi, arp_midi)
    sections = [
        (0.0, 4.0, (53, 57, 60, 64), 41, (64, 69, 72, 76)),      # Fmaj7  (Intro)
        (4.0, 8.0, (48, 52, 55, 59), 36, (64, 67, 71, 76)),      # Cmaj7  (Storefront)
        (8.0, 10.0, (57, 60, 64, 67), 45, (64, 67, 72, 74)),     # Am7    (Storefront)
        (10.0, 14.0, (53, 57, 60, 64), 41, (65, 69, 72, 76)),    # Fmaj7  (PDP)
        (14.0, 16.0, (55, 59, 62, 64), 43, (67, 71, 74, 76)),    # G6     (Cart Drawer)
        (16.0, 20.0, (52, 55, 59, 62), 40, (64, 67, 71, 74)),    # Em7    (Responsive)
        (20.0, 22.0, (57, 60, 64, 67), 45, (67, 72, 76, 79)),    # Am7    (Responsive)
        (22.0, 24.0, (50, 53, 57, 60), 38, (62, 65, 69, 72)),    # Dm7    (Stack)
        (24.0, 26.5, (55, 59, 62, 65), 43, (67, 71, 74, 77)),    # G7     (Stack)
        (26.5, 30.0, (48, 52, 55, 59, 64), 36, (67, 71, 72, 76)),  # Cmaj7 (Outro)
    ]

    # 1. Warm stereo pad + gentle sub bass per chord section
    for idx, (start_s, end_s, pad_notes, bass_note, _) in enumerate(sections):
        # Small crossfade overlap between chords for smooth transitions
        pad_start = max(0, int((start_s - 0.18) * SAMPLE_RATE))
        pad_end = min(TOTAL_SAMPLES, int((end_s + 0.25) * SAMPLE_RATE))
        bass_hz = midi_to_hz(bass_note)
        pad_hzs = [midi_to_hz(n) for n in pad_notes]
        pad_gain = 0.055 / math.sqrt(len(pad_hzs))

        is_outro = idx == len(sections) - 1
        for i in range(pad_start, pad_end):
            t = i / SAMPLE_RATE
            local_in = smoothstep((t - (start_s - 0.18)) / 0.45)
            local_out = 1.0 - smoothstep((t - (end_s - 0.22)) / 0.47)
            env = local_in * local_out
            if is_outro:
                env = local_in * max(0.0, 1.0 - smoothstep((t - 27.8) / 2.1))

            # Subtle movement in stereo pad
            swell = 0.85 + 0.15 * math.sin(TWO_PI * 0.25 * t)
            pl = 0.0
            pr = 0.0
            for j, hz in enumerate(pad_hzs):
                detune = 0.32 if j % 2 == 0 else -0.32
                phase_off = j * 0.7
                sl = math.sin(TWO_PI * (hz - detune) * t + phase_off) + 0.22 * math.sin(TWO_PI * 2.0 * (hz - detune) * t + phase_off)
                sr = math.sin(TWO_PI * (hz + detune) * t + phase_off) + 0.22 * math.sin(TWO_PI * 2.0 * (hz + detune) * t + phase_off)
                pl += sl
                pr += sr

            bass = math.sin(TWO_PI * bass_hz * t) * 0.14
            bass_env = smoothstep((t - start_s) / 0.08) * (1.0 - smoothstep((t - (end_s - 0.08)) / 0.14))
            if is_outro:
                bass_env = smoothstep((t - start_s) / 0.08) * max(0.0, 1.0 - smoothstep((t - 27.6) / 2.2))

            left[i] += pl * pad_gain * swell * env + bass * bass_env
            right[i] += pr * pad_gain * swell * env + bass * bass_env

    # 2. Soft electric-piano plucked arpeggio (120 BPM quarter/eighth pulse)
    step_s = 0.25
    for start_s, end_s, _, _, arp_notes in sections:
        step_idx = 0
        t0 = start_s
        while t0 < end_s - 0.08:
            if t0 >= 28.0:
                break
            note = arp_notes[step_idx % len(arp_notes)]
            hz = midi_to_hz(note)
            pan = 0.32 if step_idx % 2 == 0 else 0.68
            amp = 0.07 if t0 >= 4.0 and t0 < 26.5 else 0.05
            if step_idx % 4 == 0:
                amp *= 1.18
            dur_s = 0.62
            s_start = int(t0 * SAMPLE_RATE)
            s_end = min(TOTAL_SAMPLES, int((t0 + dur_s) * SAMPLE_RATE))
            for i in range(s_start, s_end):
                lt = (i - s_start) / SAMPLE_RATE
                env = smoothstep(lt / 0.012) * math.exp(-lt * 5.2)
                tone = math.sin(TWO_PI * hz * lt) + 0.25 * math.sin(TWO_PI * 2.0 * hz * lt) * math.exp(-lt * 9.0)
                val = tone * amp * env
                left[i] += val * (1.0 - pan) * 1.4
                right[i] += val * pan * 1.4
            t0 += step_s if (step_idx % 2 == 0 or (4.0 <= t0 < 26.5)) else step_s * 2.0
            step_idx += 1

    # 3. Gentle modern kick + light filtered shaker between 4.0s and 26.5s
    beat_s = 0.5
    t_beat = 4.0
    beat_num = 0
    while t_beat < 26.4:
        # Soft kick on beats 0 and 2 of each 4-beat bar
        if beat_num % 2 == 0:
            k_start = int(t_beat * SAMPLE_RATE)
            k_end = min(TOTAL_SAMPLES, int((t_beat + 0.22) * SAMPLE_RATE))
            phase = 0.0
            for i in range(k_start, k_end):
                lt = (i - k_start) / SAMPLE_RATE
                freq = 44.0 + 68.0 * math.exp(-lt * 28.0)
                phase += TWO_PI * freq / SAMPLE_RATE
                env = smoothstep(lt / 0.004) * math.exp(-lt * 16.0)
                val = math.sin(phase) * 0.17 * env
                left[i] += val
                right[i] += val

        # Delicate shaker on off-beats
        sh_time = t_beat + 0.25
        if sh_time < 26.4:
            sh_start = int(sh_time * SAMPLE_RATE)
            sh_end = min(TOTAL_SAMPLES, int((sh_time + 0.06) * SAMPLE_RATE))
            prev = 0.0
            for i in range(sh_start, sh_end):
                lt = (i - sh_start) / SAMPLE_RATE
                raw = rng.uniform(-1.0, 1.0)
                # Simple high-pass difference filter for airy shaker texture
                hp = raw - prev
                prev = raw
                env = smoothstep(lt / 0.004) * math.exp(-lt * 55.0)
                val = hp * 0.014 * env
                left[i] += val * 0.85
                right[i] += val * 1.15

        t_beat += beat_s
        beat_num += 1

    # 4. Subtle bell cues on scene markers (0s, 4s, 10s, 16s, 22s, 26.5s)
    cue_notes = [(0.18, 76), (4.0, 79), (10.0, 81), (16.0, 79), (22.0, 83), (26.5, 84)]
    for c_time, c_note in cue_notes:
        hz = midi_to_hz(c_note)
        c_start = int(c_time * SAMPLE_RATE)
        c_end = min(TOTAL_SAMPLES, int((c_time + 1.35) * SAMPLE_RATE))
        for i in range(c_start, c_end):
            lt = (i - c_start) / SAMPLE_RATE
            env = smoothstep(lt / 0.015) * math.exp(-lt * 2.8)
            val = (math.sin(TWO_PI * hz * lt) + 0.18 * math.sin(TWO_PI * 2.0 * hz * lt)) * 0.055 * env
            left[i] += val * 0.95
            right[i] += val * 1.05

    # 5. Master fade-in (0.4s), fade-out (1.6s), and soft peak normalization to -1.5 dBFS
    peak = 0.0
    for i in range(TOTAL_SAMPLES):
        t = i / SAMPLE_RATE
        fade_in = smoothstep(t / 0.4)
        fade_out = 1.0 - smoothstep((t - (DURATION_S - 1.6)) / 1.55)
        gain = fade_in * fade_out
        l = math.tanh(left[i] * gain * 1.3)
        r = math.tanh(right[i] * gain * 1.3)
        left[i] = l
        right[i] = r
        peak = max(peak, abs(l), abs(r))

    target_peak = 10.0 ** (-6.0 / 20.0)
    scale = (target_peak / peak) if peak > 1e-6 else 1.0

    out_path.parent.mkdir(parents=True, exist_ok=True)
    frames = bytearray(TOTAL_SAMPLES * 4)
    for i in range(TOTAL_SAMPLES):
        li = max(-32767, min(32767, int(round(left[i] * scale * 32767.0))))
        ri = max(-32767, min(32767, int(round(right[i] * scale * 32767.0))))
        struct.pack_into("<hh", frames, i * 4, li, ri)

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(frames)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 30-second instrumental WAV for promo video.")
    parser.add_argument("--out", type=Path, required=True, help="Output WAV file path.")
    args = parser.parse_args()
    generate_track(args.out)
    print(f"Wrote {args.out} ({DURATION_S:.1f}s @ {SAMPLE_RATE}Hz stereo)")


if __name__ == "__main__":
    main()
