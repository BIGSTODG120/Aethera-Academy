# Background music — source and licence

The academy ships optional background music in `public/music/`. It is off by
default; Parent → Settings → Background music turns it on, picks a track and
sets its own volume. The files are served from the build, so the music works
with the network off and nothing streams or reports anywhere.

## What is included

| File | Title in the app | Credit | Licence |
| --- | --- | --- | --- |
| `prettyjohn1-kids-kids-music-604448.mp3` | Playground | prettyjohn1 via Pixabay | Pixabay Content License |
| `bombinsound-happy-kids-background-music-15-second-499550.mp3` | Happy kids (15 seconds) | BombinSound via Pixabay | Pixabay Content License |

Both are used as **background music inside a larger work** (the academy), which
the Pixabay Content License allows for commercial and non-commercial use. No
attribution is required; it is given here and in the app's parent settings
anyway. What the licence does not allow is distributing the audio **on its own**
— a music pack, a stock library, or a product whose main value is the tracks.
The academy is not that: the music is an optional bed behind the lessons.

Source of the terms: <https://pixabay.com/service/license-summary> and
<https://pixabay.com/service/terms> (Pixabay Content License, reviewed
2026-12-03).

If a track is ever replaced, update this table and the `credit`/`license`
fields in `src/app/academy/music.ts` in the same commit, and keep the download
receipt for the file.

## Not included

Three files from the same Downloads folder were **not** added:

- `p_11260067_77.mp3`
- `p_26188007_503.mp3`
- `p_26450272_672.mp3`

Their names do not identify a source, and their ID3 tags carry only an encoder
string (`Lavf59.27.100`), so there is no way to prove they may be redistributed.
They stay out until the download page or licence for each one is confirmed. To
add one: drop the file in `public/music/`, add an entry to `MUSIC_TRACKS` in
`src/app/academy/music.ts` with its credit and licence, and add a row to the
table above.
