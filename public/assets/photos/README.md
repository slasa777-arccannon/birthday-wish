# Photos

Drop your photos here, then reference them by path in the data files.

Examples:
- /assets/photos/first-date.jpg  → used in data/memories.ts
- /assets/photos/our-trip.jpg    → used in data/surprises.ts

Two placeholder images ship by default:
- placeholder-memory.png
- placeholder-surprise.png

Replace them or point the data files at your own files. Missing images are
handled gracefully with a soft fallback, so nothing breaks if a file is absent.
