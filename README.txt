ALPHA GALLERY

USE
  Edit 1file.txt (media.txt is also read), publish, refresh. No code changes needed.
  Format details: DATE_METADATA_FORMAT.txt.
  1file.txt: a link ending in .txt is loaded as a remote media list (e.g. a raw GitHub or Gist file).
  Other links are added as media directly.

HOSTING
  Static only. Upload all files to the repository root (GitHub Pages works, including subpaths).
  Opening index.html via file:// will not load the .txt files; use a web server or GitHub Pages.
  media.txt and 1file.txt are re-fetched uncached on each visit.
  GitHub "blob" links are converted to raw.githubusercontent.com links automatically.

LOADING ORDER
  Rows on screen load first (high priority), then rows above and below (low priority, slightly delayed).
  Tiles scrolled past quickly never start loading. Date reading follows the same order: visible items first.

LIMITS (honest notes)
  - No fixed item limit; the grid renders only visible rows. Real limits are your browser, host, and bandwidth.
  - Remote hosts may block hotlinking, embedding or CORS. Google Drive/Dropbox page links are not direct media links.
  - Remote .txt lists must be served with CORS (raw.githubusercontent.com is).
  - Video tiles preview via a metadata-only load; some codecs (e.g. HEVC .mov) won't preview in all browsers.
  - Segmented videos: parts play as one video with one progress bar and a prefetched next part. Plain MP4 parts
    cannot be truly gapless in browsers; a brief gap is possible. Durations need CORS-free metadata access to the files.
    For guaranteed seamless playback use one HLS (.m3u8) stream (hls.js loads from jsDelivr only when needed).
  - Audio spectrum is real only when the host allows CORS; otherwise a decorative animation is shown.
  - YouTube titles come from oEmbed when allowed; duration is not available without an API key.
  - Million-scale: rendering is virtualized, but metadata is one small request per undated photo/video, read in the
    background, so huge undated lists take a long time to fully date. Use $ blocks for speed. Billions of entries do not
    fit in browser memory; split into several .txt lists linked from 1file.txt. Hosts and bandwidth set the real limit.
  - Not implemented: two-swipe header reveal (header hides on scroll down, returns on scroll up); location names;
    EXIF for PNG/WebP/HEIC; metadata for segmented videos.
  - Tiles are square crops for fast virtualization; the viewer shows true aspect ratio.
  - Not tested on real devices or browsers; only the parser, date inference and EXIF reader were checked in Node. The MP4 reader is untested.

LOADING (large collections / slow internet)
  - Only rows near the screen exist. Visible rows load first, then the direction you scroll, then the other side.
    Photos in view get fetchpriority=high, others low. While you fling-scroll, new downloads wait until you slow down.
  - Concurrency adapts: 6 downloads normally, 3 on 3G or a measured slow link, 2 on 2G/Data Saver. Chrome/Edge report the
    connection type; Safari/Firefox do not, so there the gallery measures its own load times instead.
  - On 2G, Data Saver or a very slow link: videos show a play tile instead of a preview, YouTube uses its smallest
    thumbnail, and background date reading is paused.
  - Stalled downloads are cancelled after 20 s (45 s when slow) and retried; failed photos get one retry.
  - Rows scrolled far away are removed and their downloads cancelled and released. The browser's own disk cache is
    controlled by the browser; a website cannot clear it.
  - Videos: only the FIRST FRAME is used. The frame is copied into a small 192px picture and the video download is then
    cancelled. 150 recent previews are kept in memory so scrolling back is instant. Many browsers ignore
    preload="metadata" and download the whole file, so cancelling is the reliable way. Without HTTP Range support on the
    host, the first part of the file still has to arrive before the frame can be shown; MP4 files with the "moov" header
    at the start (faststart) show their first frame fastest.
  - Photos load as originals. A website cannot shrink a photo before downloading it, so very large photos stay slow on
    slow links; smaller image files are the only fix.

YOUTUBE
  YouTube links play inside the gallery at full size (use the player's own fullscreen button for true fullscreen).
  Long videos, live replays and Shorts work. Playback uses YouTube's official embedded player, so it needs internet and
  works only for videos whose owner allows embedding. Private, removed, age-restricted or embedding-disabled videos show a
  message with an "Open on YouTube" link. A website cannot play or download YouTube videos any other way.
