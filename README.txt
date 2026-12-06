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
  - Only rows near the screen exist. The visible rows load first, then the direction you are scrolling, then the other side.
    At most 6 downloads run at once (3 on slow or data-saver connections).
  - Rows scrolled far away are removed and their downloads cancelled and released, so memory stays low. The browser's own
    HTTP disk cache is controlled by the browser; a website cannot clear it.
  - Photos first show a tiny blurred preview, then switch to the full original when it finishes loading. The preview comes
    from the free wsrv.nl resizing service; if it is unreachable, blocked or the file is private/local, that step is skipped
    and the original loads directly. Progressive JPEGs also draw progressively on their own.
