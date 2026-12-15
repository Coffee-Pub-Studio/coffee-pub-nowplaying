# TODO

Living list of work for coffee-pub-nowplaying. Update it as items move. `[x]` = done, `[~]` = in progress.

## Now Playing designs
- [x] Rotating LP view
- [x] Picture-disc LP (image is the whole record)
- [x] Cassette tape
- [x] 8-track tape
- [x] CD
- [x] Zune (random shell colour; bronze chrome on brown/orange)
- [~] Phone (Plexamp-style music screen) — built, awaiting feedback
- [ ] Drop shadows under clock-face elements
- [ ] Drop shadow under the record needle arm
- [ ] Option: randomly choose Now Playing type
- [ ] Option: cycle Now Playing type every X seconds
- [ ] Option: choose Now Playing type by decade
  - 1960s and earlier = LP, 1970s = 8-track, 1980s = cassette, 1990s = CD, 2000s = Zune, 2010s+ = phone
  - Needs the release year in the now-playing data (unverified whether Plex supplies it)
- [ ] Phone: update play/pause icon when the player pauses (currently only on track change)
- [ ] Zune: optional config setting to pin the shell colour

## Now Playing / clock
- [ ] Reorder the paused data (needs a re-brief)
- [ ] Use background art on the clock screen if available
- [ ] Clean up clock view
- [ ] Add digital clock view
- [ ] Full screen clock

## Stats
- [ ] Revisit all stats screens (breaks when "last played" shows; further tweaks; vertical layout unchecked)
- [ ] Add stats on/off

## Platform / security
- [ ] Set up external access
- [ ] Run security checks (`/config` and `/api/accounts` are currently unauthenticated)
- [ ] Lock down settings per user
- [ ] Re-enable the Docker build cache (`cache-from/to: type=gha`)

## Future ideas
- [ ] Support Spotify as a source

## Done
- [x] Better "no album art" experience
- [x] Second user does not load / stuck on "loading"
- [x] Padding between data on now-playing
- [x] Analogue clock leveraging album art
- [x] Rotate stats instead of one crammed screen
- [x] Data visualisation for stats (odometer, donut, year calendar)
- [x] Progress bar and elapsed time no longer jump
- [x] Horizontal / vertical layout toggle
- [x] Toggles for weather and digital clock (clock screen)
- [x] Clock option: no album art background

## Not yet verified on the real server / iPad
- Hours total on the "By the numbers" page (depends on Plex `/library/metadata/` lookups)
- Self-refreshing page (each iPad needs one manual refresh to adopt it)
- CD wobble fix and 8-track roller/tape animation motion
- Stats populate only after the server's first 15-minute refresh
