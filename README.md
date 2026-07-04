# TubeCraft

Paste a YouTube video ID or URL and instantly get:

- the full video URL
- the video title (via the YouTube Data API)
- a ready-to-paste Google Sheets `HYPERLINK()` formula

No build step. No framework. Just `index.html`, `style.css`, and `script.js`.

## Usage

1. Open the page.
2. Paste a YouTube ID or URL into the box — it runs automatically, no click or Enter needed.
3. Press **Enter** to copy: first press copies the URL, second copies the title, third copies the Sheets formula. Press Enter again and it loops back to the URL.
4. The box clears itself after a successful fetch, ready for the next paste.

The **Run** button still works too, as a manual fallback.

Accepted input formats:
- Bare ID — `dQw4w9WgXcQ`
- Full watch URL — `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
- Watch URL with extra params — `https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s`
- Short link — `https://youtu.be/dQw4w9WgXcQ`
- Shorts link — `https://www.youtube.com/shorts/dQw4w9WgXcQ`
- Embed link — `https://www.youtube.com/embed/dQw4w9WgXcQ`
- Just the ID with leftover junk pasted alongside it — `dQw4w9WgXcQ&t=42s`


## License

No license specified — add one (e.g. MIT) if you plan to share this publicly.
