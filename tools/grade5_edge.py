"""Build the Grade 5 static English clip set. Network use requires --render.

Requires edge-tts, numpy, soundfile and ffmpeg to render. Only fixed English
teaching text is sent for synthesis. No runtime speech API or Azure account.
"""
import argparse
import asyncio
import hashlib
import io
import subprocess

from grade5_speech import CACHE, COURSE, check, plan

VOICE = 'en-GB-HollieNeural'
STORE = CACHE / 'edge-v1'
# Isolate the target using the pause separating it from a disambiguating cue.
CONTEXT = {'close': ('Open, close.', 1), 'wind': ('Wind, rain and snow.', 0)}


def isolate(data, marks, word):
    import numpy as np
    import soundfile as sf
    index = CONTEXT[word][1]
    if len(marks) < 2 or marks[index]['text'].lower() != word:
        raise ValueError('Cannot identify isolated headword')
    audio, rate = sf.read(io.BytesIO(data))
    start = (marks[0]['offset'] + marks[0]['duration']) / 1e7
    end = marks[1]['offset'] / 1e7
    audible = np.flatnonzero(np.abs(audio) > .007)
    breaks = [(l, r) for l, r in zip(audible, audible[1:])
              if r - l > .10 * rate and start - .1 < (l + r) / (2 * rate) < end + .16]
    if len(breaks) != 1:
        raise ValueError('No unique pause between headwords')
    cut = sum(breaks[0]) // 2
    selected = audio[cut:] if index else audio[:cut]
    padded = np.pad(selected, (rate // 12, rate // 8)).astype('<f4')
    return subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(rate),
                           '-ac', '1', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '80k',
                           '-id3v2_version', '0', '-f', 'mp3', 'pipe:1'],
                          check=True, input=padded.tobytes(), stdout=subprocess.PIPE).stdout


def validate(name, data):
    import soundfile as sf
    check(data)
    seconds = sf.info(io.BytesIO(data)).duration
    if name.startswith('audio/'):
        ok = .4 <= seconds < 4
    elif name.startswith('lesson-audio/story-'):
        ok = 1.0 <= seconds < 18
    else:
        ok = 2.0 <= seconds < 40
    if not ok:
        raise ValueError(f'Unexpected duration for {name}: {seconds}')
    return seconds


async def make(name, text):
    import edge_tts
    rate = '-14%' if name.startswith('audio/') else '-12%'
    spoken = CONTEXT[text][0] if text in CONTEXT else text
    signature = '\n'.join([VOICE, rate, text, spoken])
    filename = STORE / (hashlib.sha256(signature.encode()).hexdigest() + '.mp3')
    if filename.is_file():
        validate(name, filename.read_bytes())
        return filename
    for attempt in range(3):
        try:
            stream = edge_tts.Communicate(spoken, voice=VOICE, rate=rate, boundary='WordBoundary',
                                          connect_timeout=12, receive_timeout=35)
            content = bytearray()
            marks = []
            async for chunk in stream.stream():
                if chunk['type'] == 'audio':
                    content.extend(chunk['data'])
                if chunk['type'] == 'WordBoundary':
                    marks.append(chunk)
            data = bytes(content)
            if text in CONTEXT:
                data = isolate(data, marks, text)
            validate(name, data)
            filename.write_bytes(data)
            return filename
        except Exception as exc:
            print(name, type(exc).__name__, 'attempt', attempt + 1, flush=True)
            if attempt == 2:
                raise RuntimeError('Failed to synthesise ' + name) from None
            await asyncio.sleep(3 * (attempt + 1))


async def render(clips):
    STORE.mkdir(parents=True, exist_ok=True)
    # Limit parallel work and reuse completed recordings across interruptions.
    queue = iter(clips.items())
    ready = {}

    async def worker():
        for name, text in queue:
            ready[name] = await make(name, text)
            if len(ready) % 30 == 0:
                print('Validated', len(ready), '/', len(clips), flush=True)
            await asyncio.sleep(.18)

    await asyncio.gather(*(worker() for _ in range(3)))
    if set(ready) != set(clips):
        raise RuntimeError('Incomplete recording set')
    report = audit(ready)
    for name, file in ready.items():
        target = COURSE / name
        target.parent.mkdir(exist_ok=True)
        target.write_bytes(file.read_bytes())
    (COURSE / 'voice.js').write_text('const Grade5VoiceReady = true;\nif (typeof module !== "undefined") module.exports = Grade5VoiceReady;\n')
    print('Installed', report)


def audit(files):
    seen = set()
    durations = []
    for name, file in files.items():
        data = file.read_bytes()
        durations.append(validate(name, data))
        seen.add(hashlib.sha256(data).digest())
    if len(seen) != len(files):
        raise ValueError('Duplicate recordings')
    return {'count': len(files), 'shortest': min(durations), 'longest': max(durations),
            'total_seconds': round(sum(durations), 2)}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    operation = parser.add_mutually_exclusive_group()
    operation.add_argument('--render', action='store_true', help='Send static text to Edge TTS and build the full clip set.')
    operation.add_argument('--verify', action='store_true', help='Decode the installed release without using the network.')
    args = parser.parse_args()
    clips = plan()
    if args.render:
        asyncio.run(render(clips))
    elif args.verify:
        print(audit({name: COURSE / name for name in clips}))
    else:
        print('Dry run:', VOICE, len(clips), 'English clips. Use --render to synthesise.')
