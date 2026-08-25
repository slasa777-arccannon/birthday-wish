# Music

Drop an mp3 here for background music, then set its path in data/config.ts:

  backgroundMusic: '/assets/music/our-song.mp3'

You can also attach short audio clips to individual surprises in
data/surprises.ts via the `audio` field, e.g.:

  audio: '/assets/music/voice-note.mp3'

Until a file is added, the music button shows a disabled state and the app
works perfectly without sound (browsers block autoplay without interaction).
