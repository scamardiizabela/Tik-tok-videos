"""Fit a VO to editorial blocks and create an original musical bed and foley."""
import argparse
import json
import math
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SAMPLE_RATE = 48000
CUTS = json.loads((ROOT / "src/cuts.json").read_text())
STARTS = [("já", "interpretou"), ("segundo", "daniel"), ("o", "primeiro"), ("o", "segundo"), ("o", "terceiro"), ("mas", "como")]
N = SAMPLE_RATE * CUTS[-1]


def command(*args):
    return subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", *args])


def write_mp3(name, audio, kbps=112):
    data = np.float32(np.clip(audio, -0.99, 0.99)).tobytes()
    subprocess.run([
        "ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar",
        str(SAMPLE_RATE), "-ac", str(audio.shape[1] if audio.ndim > 1 else 1),
        "-i", "-", "-c:a", "libmp3lame", "-b:a", f"{kbps}k",
        str(ROOT / "public/audio" / name),
    ], input=data, check=True)


def edit_voice(source, words):
    indexes = []
    cursor = 0
    normalized = [word["text"].lower().strip(".,?!:‘’") for word in words]
    for first, second in STARTS:
        cursor = next(i for i in range(cursor, len(words)-1) if normalized[i:i+2] == [first, second])
        indexes.append(cursor)
        cursor += 1
    indexes.append(len(words))
    captions = []
    voice = np.zeros(N, dtype=np.float32)
    cue_times = {}
    for scene, (left, right) in enumerate(zip(indexes, indexes[1:])):
        segment = words[left:right]
        start = max(0, segment[0]["start"] - 0.035)
        end = segment[-1]["end"] + 0.04
        target = CUTS[scene + 1] - CUTS[scene]
        lead = 0.08 if scene == 0 else 0.12
        tail = 0.26 if scene in (0, 5) else 0.2
        speed = (end - start) / (target - lead - tail)
        samples = np.frombuffer(command(
            "-ss", str(start), "-t", str(end - start), "-i", str(source),
            "-af", f"atempo={speed:.8f},highpass=f=68,alimiter=limit=0.91",
            "-ar", str(SAMPLE_RATE), "-ac", "1", "-f", "f32le", "-",
        ), dtype=np.float32).copy()
        fade_length = int(0.014 * SAMPLE_RATE)
        samples[:fade_length] *= np.linspace(0, 1, fade_length, dtype=np.float32)
        samples[-fade_length:] *= np.linspace(1, 0, fade_length, dtype=np.float32)
        offset = CUTS[scene] + lead
        dest = round(offset * SAMPLE_RATE)
        end_frame = round(CUTS[scene + 1] * SAMPLE_RATE)
        samples = samples[:end_frame - dest]
        voice[dest:dest + len(samples)] = samples
        for word in segment:
            item = {
                "text": word["text"],
                "start": round(offset + (word["start"] - start) / speed, 3),
                "end": round(offset + (word["end"] - start) / speed, 3),
                "scene": scene,
            }
            captions.append(item)
            cue_times.setdefault((scene, item["text"].lower().strip(".,?!‘’")), item["start"])
        print(f"Scene {scene + 1} | {end-start:.2f}s → {target-lead-tail:.2f}s | tempo {speed:.3f}")
    (ROOT / "src/captions.json").write_text(
        json.dumps(captions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return voice, cue_times


def synthesize(voice, cue_times):
    rng = np.random.default_rng(3327)
    music = np.zeros((N, 2), np.float32)
    effects = np.zeros((N, 2), np.float32)
    bar = 60 / 104 * 4
    chords = [(57, 60, 64, 67), (53, 57, 60, 64), (60, 64, 67, 71), (55, 59, 62, 69)]

    def place(bus, at, tone, amplitude, pan=0):
        i = round(at * SAMPLE_RATE)
        length = min(len(tone), N - i)
        if length <= 0:
            return
        theta = (pan + 1) * math.pi / 4
        bus[i:i + length, 0] += tone[:length] * (amplitude * math.cos(theta))
        bus[i:i + length, 1] += tone[:length] * (amplitude * math.sin(theta))

    def pluck(note, sec, brightness=1):
        t = np.arange(round(sec * SAMPLE_RATE)) / SAMPLE_RATE
        hz = 440 * 2 ** ((note - 69) / 12)
        oscillator = np.sin(2 * np.pi * hz * t)
        oscillator += 0.22 * brightness * np.sin(4 * np.pi * hz * t) * np.exp(-t * 4.2)
        oscillator += 0.07 * brightness * np.sin(6.04 * np.pi * hz * t) * np.exp(-t * 8)
        return oscillator * np.minimum(1, t * 140) * np.exp(-t * 6)

    for i in range(math.ceil(60 / bar)):
        at = i * bar
        chord = chords[i % len(chords)]
        for j, note in enumerate((chord[0] - 12, chord[2] - 12)):
            place(music, at + j * bar / 2, pluck(note, 0.64, 0.5), 0.062, -0.2)
        for j, offset in enumerate((0.33, 0.78, 1.18, 1.62)):
            note = chord[(j + 1) % 4] + (12 if j == 3 else 0)
            place(music, at + offset, pluck(note, 0.7), 0.039, -0.24 if j % 2 else 0.35)
        if i % 2 == 0:
            place(music, at + 0.13, pluck(chord[2]+12, 1.0, .6), .018, .5)

    for scene, word, note in [
        (0, "reagiu", 48), (1, "goleman", 76), (1, "coautores", 72),
        (2, "reagir", 46), (2, "sequestro", 69), (3, "mensagem", 78),
        (3, "necessariamente", 66), (4, "afetar", 52), (4, "cadeia", 63),
        (5, "identifique", 72), (5, "perspectiva", 67), (5, "comentários", 76),
    ]:
        if (scene, word) in cue_times:
            place(effects, cue_times[scene, word], pluck(note, .32), .085, -.17 if scene % 2 else .17)

    t = np.arange(int(.25 * SAMPLE_RATE)) / SAMPLE_RATE
    noise = rng.normal(0, 1, len(t))
    smooth = np.convolve(noise, np.hanning(42) / 21, mode="same")
    sweep = smooth * np.sin(np.pi * t / .25) ** 2
    for at in CUTS[1:-1]:
        place(effects, at - .10, sweep, .095, .2)

    time = np.arange(N) / SAMPLE_RATE
    envelope = np.clip(time / .45, 0, 1) * np.clip((60 - time) / 1.1, 0, 1)
    valley = 1 - .46 * np.exp(-((time - 15.7)/3.2)**2)
    music *= (envelope * valley)[:, None]
    write_mp3("trilha.mp3", music, 96)
    write_mp3("efeitos.mp3", effects, 96)
    write_mp3("narracao.mp3", voice, 112)
    signal = voice[:, None]*.86 + music*.63 + effects*.76
    write_mp3("mix.mp3", signal, 160)


def write_voice_envelope():
    """Drive the narrator's jaw from the recorded voice, frame by frame."""
    decoded = np.frombuffer(command(
        "-i", str(ROOT / "public/audio/narracao.mp3"),
        "-ar", "24000", "-ac", "1", "-f", "f32le", "-",
    ), dtype=np.float32)
    frames = []
    for frame in range(1800):
        left = max(0, frame * 800 - 200)
        right = min(decoded.size, (frame + 1) * 800 + 200)
        frames.append(float(np.sqrt(np.mean(decoded[left:right] ** 2))))
    reference = max(0.005, np.percentile([level for level in frames if level > 0.002], 85))
    envelope = np.clip(np.array(frames) / reference, 0, 1).round(2).tolist()
    (ROOT / "src/voice-envelope.json").write_text(json.dumps(envelope) + "\n")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("voice")
    parser.add_argument("alignment")
    args = parser.parse_args()
    words = json.loads(Path(args.alignment).read_text(encoding="utf-8"))["words"]
    voice, cues = edit_voice(Path(args.voice), words)
    synthesize(voice, cues)
    write_voice_envelope()


if __name__ == "__main__":
    main()
