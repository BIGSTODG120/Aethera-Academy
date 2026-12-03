# More voices for the academy

The academy never downloads a voice itself: it reads with whatever voices the
browser already has on the device. That keeps the no-server, no-account promise
and keeps every word on the machine. So "getting more voices" means installing
them in the operating system, then reloading the page so the browser re-reads
the list.

Where to check what the browser can see: **Parent → Settings → Voice on this
device**. It lists every installed voice, natural ones first, with its language.
Pick one, press **Test the voice**, and the four narrators (Kip, Sprout, Nova,
Bramble) will use it.

## Windows 10 and 11 — free, both female and male, about 50 languages

The old Microsoft David, Mark and Zira are the *defaults*, not the limit. Extra
language packs each bring their own voices:

1. **Settings → Time & Language → Speech → Manage voices → Add voices.**
2. Tick the languages you want (English (United Kingdom), English (Australia),
   English (India), Spanish, French … each adds female and male voices).
3. Reload the academy, then look in Parent → Settings.

The exact voice names vary by Windows build; that list is the truth for your PC.
A language pack does not change your display language or keyboard.

**Natural voices (Jenny, Aria, Guy, Sonia, Ryan, Neerja, Prabhat …)** install
from **Settings → Accessibility → Narrator → Add natural voices**. They are the
best-sounding free voices Microsoft offers and they work offline afterwards.
Be aware of the catch: they belong to Narrator. Windows does not publish them to
SAPI 5, which is the list Chrome and Edge hand to web pages, so they usually do
**not** appear in this app's voice list. They will sound wonderful in Narrator
and in Edge's Read Aloud (which streams its own online voices) and not here.
An unofficial adapter, NaturalVoiceSAPIAdapter, sometimes bridges them; treat it
as unsupported.

## iPhone, iPad and Mac — the best free quality this app can actually use

1. **Settings → Accessibility → Spoken Content → Voices → English** (iOS/iPadOS)
   or **System Settings → Accessibility → Spoken Content → System Voice →
   Manage Voices** (macOS).
2. Download the **Enhanced** or **Premium** version of any voice — Ava, Samantha,
   Zoe, Tom, Alex, Daniel, Karen, Moira, Tessa, Serena, Rishi and others.
3. Reload the academy in Safari or Chrome. These do show up, and they are far
   better than the default.

## Android

**Settings → Accessibility → Text-to-speech output → Google Text-to-speech →
Install voice data**, per language. Chrome on Android lists those voices, with
several female and male variants per language.

## Windows third-party voices

- **RHVoice** — free and open source, ships a SAPI 5 engine, several languages.
- **IVONA, CereProc, Acapela, VoicedByMe** — paid, per-device licences, good
  quality; they register as SAPI 5 voices and therefore appear in Chrome/Edge.

Anything that installs as a SAPI 5 voice on Windows, or as a system voice on
Apple platforms, is available to this app. If a new voice does not appear, close
and reopen the browser (Chrome caches the voice list for the session).

## Why not a cloud voice such as speechgen.io

It is a paid online service: using it would add a server dependency, an account
and a per-character cost that could never cover 20,000 questions, and it would
undo the promise that nothing a child hears or types leaves the device. The
academy stays on device voices.
