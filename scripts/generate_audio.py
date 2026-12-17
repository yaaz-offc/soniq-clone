#!/usr/bin/env python3
"""Generate original, royalty-free demo loops for Soniq (Clone Hackathon build).

The loops are synthesized from scratch with the Python standard library only.
Each file is mono 16-bit PCM WAV at 22.05 kHz. Run from the repo root:

    python scripts/generate_audio.py
"""

from __future__ import annotations

import math
import random
import sys
import wave
from array import array
from pathlib import Path

RATE = 22050
TAU = 2.0 * math.pi
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio"

QUALITIES = {
    "maj": (0, 4, 7),
    "min": (0, 3, 7),
    "maj7": (0, 4, 7, 11),
    "min7": (0, 3, 7, 10),
    "add9": (0, 4, 7, 14),
}

ARP_PATH = (0, 1, 2, 1, 3, 2, 1, 2)


def hz(note: int) -> float:
    return 440.0 * 2.0 ** ((note - 69) / 12.0)


def wrap_add(buf: list[float], start: float, length: int, sample_at) -> None:
    """Add a voice into the loop, wrapping its tail so the loop stays seamless."""
    n = len(buf)
    start_i = int(round(start * RATE)) % n
    for i in range(length):
        buf[(start_i + i) % n] += sample_at(i / RATE, i)


def add_pad(buf: list[float], start: float, dur: float, midi: int, amp: float) -> None:
    length = int(dur * RATE)
    atk = min(0.9, dur * 0.3)
    rel = min(0.9, dur * 0.3)
    freq = hz(midi)

    def voice(t: float, _i: int) -> float:
        a = min(1.0, t / atk)
        r = min(1.0, (dur - t) / rel)
        env = (a * a * (3 - 2 * a)) * (r * r * (3 - 2 * r))
        ph = TAU * freq * t
        trem = 1.0 + 0.08 * math.sin(TAU * 0.18 * t)
        return amp * env * trem * (math.sin(ph) + 0.22 * math.sin(2 * ph + 0.2) + 0.07 * math.sin(3 * ph))

    wrap_add(buf, start, length, voice)


def add_pluck(buf: list[float], start: float, dur: float, midi: int, amp: float, decay: float = 4.2) -> None:
    length = max(1, int(dur * RATE))
    atk = max(1, int(0.006 * RATE))
    freq = hz(midi)

    def voice(t: float, i: int) -> float:
        u = i / length
        env = (min(1.0, i / atk)) * math.exp(-decay * u) * (1.0 - u)
        ph = TAU * freq * t
        return amp * env * (math.sin(ph) + 0.28 * math.sin(2 * ph) + 0.08 * math.sin(3 * ph))

    wrap_add(buf, start, length, voice)


def add_bass(buf: list[float], start: float, dur: float, midi: int, amp: float) -> None:
    length = max(1, int(dur * RATE))
    atk = max(1, int(0.012 * RATE))
    freq = hz(midi)

    def voice(t: float, i: int) -> float:
        u = i / length
        env = (min(1.0, i / atk)) * (1.0 - u * 0.55) * (1.0 if u < 0.86 else (1.0 - u) / 0.14)
        ph = TAU * freq * t
        return amp * env * (math.sin(ph) + 0.22 * math.sin(2 * ph))

    wrap_add(buf, start, length, voice)


def add_kick(buf: list[float], start: float, amp: float, dur: float = 0.3) -> None:
    length = int(dur * RATE)

    def voice(t: float, i: int) -> float:
        u = i / length
        freq = 46.0 + 80.0 * math.exp(-22.0 * t)
        return amp * math.exp(-8.5 * u) * (1.0 - u) * math.sin(TAU * freq * t)

    wrap_add(buf, start, length, voice)


def add_hat(buf: list[float], start: float, amp: float, rng: random.Random, dur: float = 0.065) -> None:
    length = int(dur * RATE)
    prev = 0.0
    noise = [rng.uniform(-1.0, 1.0) for _ in range(length)]

    def voice(_t: float, i: int) -> float:
        nonlocal prev
        x = noise[i]
        high = x - prev
        prev = x
        return amp * high * (1.0 - i / length) ** 2

    wrap_add(buf, start, length, voice)


def add_snare(buf: list[float], start: float, amp: float, rng: random.Random) -> None:
    length = int(0.16 * RATE)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(length)]

    def voice(t: float, i: int) -> float:
        u = i / length
        body = 0.35 * math.sin(TAU * 185.0 * t)
        return amp * (1.0 - u) ** 2 * (0.75 * noise[i] + body)

    wrap_add(buf, start, length, voice)


def add_rim(buf: list[float], start: float, amp: float, rng: random.Random) -> None:
    length = int(0.09 * RATE)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(length)]

    def voice(t: float, _i: int) -> float:
        return amp * math.exp(-32.0 * t) * (0.7 * math.sin(TAU * 820.0 * t) + 0.5 * noise[_i])

    wrap_add(buf, start, length, voice)


LOOPS = [
    {
        "file": "aurora-drift.wav",
        "seconds": 24,
        "bpm_label": 80,
        "progression": [(50, "maj7", 8), (47, "min7", 8), (55, "maj7", 8), (57, "maj", 8)],
        "pad": 0.115, "arp": 0.125, "arp_step": 1.0, "bass": 0.17, "bass_every": 4,
        "kick": [(0, 0.22)], "hat": 0.018, "snare": 0.0, "rim": 0.0, "seed": 11,
    },
    {
        "file": "neon-carousel.wav",
        "seconds": 28,
        "bpm_label": 103,
        "progression": [(52, "min", 4), (48, "maj", 4), (55, "maj", 4), (50, "maj", 4)] * 3,
        "pad": 0.07, "arp": 0.155, "arp_step": 0.5, "bass": 0.24, "bass_every": 1,
        "kick": [(0, 0.42), (2, 0.36)], "hat": 0.055, "snare": 0.16, "rim": 0.0, "seed": 23,
    },
    {
        "file": "paper-lanterns.wav",
        "seconds": 30,
        "bpm_label": 96,
        "progression": [(60, "maj", 4), (57, "min", 4), (53, "maj", 4), (55, "maj", 4)] * 3,
        "pad": 0.09, "arp": 0.15, "arp_step": 0.5, "bass": 0.21, "bass_every": 2,
        "kick": [(0, 0.27), (2.5, 0.16)], "hat": 0.032, "snare": 0.0, "rim": 0.1, "seed": 37,
    },
    {
        "file": "slow-tide.wav",
        "seconds": 32,
        "bpm_label": 90,
        "progression": [(57, "min7", 8), (53, "maj7", 8), (48, "maj7", 8), (55, "maj7", 8), (53, "maj7", 8), (55, "maj", 8)],
        "pad": 0.12, "arp": 0.11, "arp_step": 1.0, "bass": 0.19, "bass_every": 4,
        "kick": [(0, 0.2)], "hat": 0.022, "snare": 0.0, "rim": 0.09, "seed": 41,
    },
    {
        "file": "velvet-static.wav",
        "seconds": 34,
        "bpm_label": 85,
        "progression": [(55, "min7", 4), (51, "maj7", 4), (48, "min7", 4), (50, "min7", 4)] * 3,
        "pad": 0.085, "arp": 0.14, "arp_step": 0.5, "bass": 0.235, "bass_every": 2,
        "kick": [(0, 0.34), (1.75, 0.22)], "hat": 0.034, "snare": 0.085, "rim": 0.12, "seed": 53,
    },
    {
        "file": "porchlight.wav",
        "seconds": 36,
        "bpm_label": 80,
        "progression": [(55, "add9", 4), (52, "min", 4), (48, "maj", 4), (50, "add9", 4)] * 3,
        "pad": 0.06, "arp": 0.18, "arp_step": 0.5, "bass": 0.21, "bass_every": 1,
        "kick": [(0, 0.2), (2, 0.14)], "hat": 0.026, "snare": 0.0, "rim": 0.14, "seed": 67,
    },
]


def render_loop(spec: dict) -> list[float]:
    total_beats = sum(chord[2] for chord in spec["progression"])
    beat = spec["seconds"] / total_beats
    buf = [0.0] * int(round(spec["seconds"] * RATE))
    rng = random.Random(spec["seed"])
    cursor = 0.0

    for root, quality, beats in spec["progression"]:
        chord_len = beats * beat
        tones = [root + step for step in QUALITIES[quality]]
        if spec["pad"]:
            for note in tones:
                add_pad(buf, cursor, chord_len + beat * 0.35, note, spec["pad"])
        if spec["arp"]:
            step = spec["arp_step"]
            count = int(round(beats / step))
            for s in range(count):
                degree = ARP_PATH[s % len(ARP_PATH)] % len(tones)
                octave = 12 if tones[degree] < 64 else 0
                start = cursor + s * step * beat
                add_pluck(buf, start, step * beat * 2.0, tones[degree] + octave, spec["arp"] * (1.0 if s % 4 == 0 else 0.8))
        if spec["bass"]:
            every = spec["bass_every"]
            b = 0.0
            while b < beats - 1e-9:
                bass_midi = root - 12 if root - 12 >= 38 else root
                if int(round(b)) % 4 == 2:
                    bass_midi += 7
                add_bass(buf, cursor + b * beat, every * beat * 0.92, bass_midi, spec["bass"])
                b += every
        cursor += chord_len

    bars = total_beats // 4
    for bar in range(bars):
        bar_start = bar * 4 * beat
        for offset, amp in spec["kick"]:
            add_kick(buf, bar_start + offset * beat, amp)
        for offset in (1, 3):
            if spec["snare"]:
                add_snare(buf, bar_start + offset * beat, spec["snare"], rng)
            if spec["rim"]:
                add_rim(buf, bar_start + offset * beat, spec["rim"], rng)
        if spec["hat"]:
            for step in range(8):
                add_hat(buf, bar_start + step * 0.5 * beat, spec["hat"] * (1.0 if step % 2 else 0.6), rng)

    peak = max(abs(x) for x in buf) or 1.0
    scale = 0.9 / peak
    return [max(-1.0, min(1.0, x * scale)) for x in buf]


def write_wav(path: Path, samples: list[float]) -> None:
    data = array("h", (int(round(x * 32767)) for x in samples))
    if sys.byteorder != "little":
        data.byteswap()
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(data.tobytes())


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for spec in LOOPS:
        samples = render_loop(spec)
        path = OUT_DIR / spec["file"]
        write_wav(path, samples)
        print(f"wrote {path.relative_to(OUT_DIR.parents[1])}  {len(samples) / RATE:.2f}s  (~{spec['bpm_label']} BPM)")


if __name__ == "__main__":
    main()
