"""Produce Grade 5 MP3s locally; only --render sends text to an existing Azure Speech resource.

Use az login first. Dependencies for rendering only: azure-identity, soundfile, numpy.
No subscription key, CLI output or identity data is written to the published site.
"""
import argparse
import hashlib
import html
import io
import json
import re
import shutil
import subprocess
import time
from pathlib import Path
from urllib import request, error
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT / 'courses' / 'grade5'
CACHE = ROOT / 'verification' / 'grade5-speech'
VOICE = 'en-GB-SoniaNeural'


def plan():
    expression = "JSON.stringify(['words','lessons','stories'].map(n=>require('./'+n+'.js')))"
    words, lessons, stories = json.loads(subprocess.check_output(['node', '-p', expression], cwd=COURSE))
    result = {}
    for i, word in enumerate(words):
        if i != word['id']:
            raise ValueError('Word IDs must match the list order')
        en = word['en']
        teaching = lessons[en]
        result[f'audio/{i}.mp3'] = en
        result[f'lesson-audio/word-{i}.mp3'] = teaching['meaning'] + ' ' + teaching['line'].replace('*', '')
    for i, story in enumerate(stories, 1):
        for j, (line, _) in enumerate(story['scenes']):
            result[f'lesson-audio/story-{i}-{j}.mp3'] = line.replace('*', '')
    return result


def ssml(text):
    ipa = {'close': 'kləʊz', 'wind': 'wɪnd', 'Mrs': 'ˈmɪsɪz', 'project': 'ˈprɒdʒekt', 'subject': 'ˈsʌbdʒɪkt'}
    body = html.escape(text)
    if text in ipa:
        body = f'<phoneme alphabet="ipa" ph="{ipa[text]}">{body}</phoneme>'
    return (f'<speak version="1.0" xml:lang="en-GB" xmlns="http://www.w3.org/2001/10/synthesis">'
            f'<voice name="{VOICE}"><prosody rate="-12%">{body}</prosody></voice></speak>').encode()


def account(name, group):
    args = ['az', 'cognitiveservices', 'account', 'show', '--name', name, '--resource-group', group,
            '--query', '{id:id,region:location,kind:kind,state:properties.provisioningState}', '-o', 'json']
    meta = json.loads(subprocess.check_output(args))
    if meta['kind'] not in ('SpeechServices', 'CognitiveServices', 'AIServices') or meta['state'] != 'Succeeded':
        raise SystemExit('Choose a ready Azure Speech or multi-service resource.')
    if not re.fullmatch(r'[a-z0-9]+', meta['region']):
        raise SystemExit('Select a regional speech resource.')
    return meta


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def synth(meta, credential, payload):
    url = 'https://' + meta['region'] + '.tts.speech.microsoft.com/cognitiveservices/v1'
    auth = credential.get_token('https://cognitiveservices.azure.com/.default')
    headers = {'Authorization': 'Bearer aad#' + meta['id'] + '#' + auth.token,
               'Content-Type': 'application/ssml+xml', 'User-Agent': 'LucasLabGrade5',
               'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3'}
    call = request.Request(url, data=payload, headers=headers, method='POST')
    try:
        with request.build_opener(NoRedirect).open(call, timeout=45) as resp:
            if not resp.headers.get_content_type().startswith('audio/'):
                raise SystemExit('Azure Speech did not return audio.')
            return resp.read()
    except error.HTTPError as exc:
        raise SystemExit(f'Azure Speech HTTP {exc.code}; check region, permissions, quota and Entra configuration.') from None
    except error.URLError:
        raise SystemExit('Cannot reach Azure Speech. Existing validated clips are cached locally.') from None


def check(data):
    import numpy as np
    import soundfile as sf
    audio, rate = sf.read(io.BytesIO(data))
    if not (data.startswith(b'\xff') and .15 < len(audio)/rate < 55 and np.isfinite(audio).all() and np.max(np.abs(audio))>.02):
        raise SystemExit('Invalid recording: no release files changed.')


def render(clips, meta):
    from azure.identity import AzureCliCredential
    CACHE.mkdir(parents=True, exist_ok=True)
    credential = AzureCliCredential()
    ready = {}
    for name, text in clips.items():
        body = ssml(text)
        file = CACHE / (hashlib.sha256(body).hexdigest() + '.mp3')
        if not file.exists():
            data = synth(meta, credential, body)
            check(data)
            file.write_bytes(data)
            time.sleep(.4)
        check(file.read_bytes())
        ready[name] = file
    for name, file in ready.items():
        target = COURSE / name
        target.parent.mkdir(exist_ok=True)
        shutil.copyfile(file, target)
    (COURSE/'voice.js').write_text('const Grade5VoiceReady = true;\nif (typeof module !== "undefined") module.exports = Grade5VoiceReady;\n')
    print('Validated and installed', len(ready), 'English prompts.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--plan', action='store_true')
    action.add_argument('--render', action='store_true')
    parser.add_argument('--name')
    parser.add_argument('--group')
    args = parser.parse_args()
    clips = plan()
    for text in clips.values():
        ElementTree.fromstring(ssml(text))
    if args.plan:
        print(json.dumps(clips))
    elif args.render:
        if not args.name or not args.group:
            parser.error('Choose an existing --name and --group after az login.')
        render(clips, account(args.name, args.group))
    else:
        print('Dry run only:', len(clips), 'SSML documents;', sum(map(len, clips.values())), 'text characters.')
