"""Make the web films for the hero from the shop's own film.

    python tools/hero.py              writes into assets/hero/
    python tools/hero.py <folder>     writes into another folder (to try it)

Needs ffmpeg. The original is assets/hero/1.mp4 (6 s, 1280x720, 24 fps). It
is never changed. This writes:

  hero.mp4, hero.webp              16:9, beside the headline, and its first frame
  hero-phone.mp4, hero-phone.webp  2:3, the upright strip a phone shows

Each film repeats without a visible jump: its last FADE seconds dissolve
into its first, so it comes out FADE seconds shorter than the original. The
sound is dropped (the site plays the film muted anyway) and the files are
made to start playing before they have fully arrived (+faststart).

On a phone only an upright strip of the film is shown. PHONE_X says where
that strip sits, as the fraction of the width at its centre: 0.78 follows
the woman at the rail in the current film. Look at hero-phone.webp after a
change. If the new film has another length or size, change the numbers
below first.
"""
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "hero", "1.mp4")

DURATION = 6.0      # seconds of the original that are used
FADE = 0.75         # seconds of dissolve where the end meets the start
WIDE = (1280, 720)
PHONE = (480, 720)
PHONE_X = 0.78      # centre of the phone strip, as a fraction of the width


def run(args):
    print(" ".join(args[-1:]))
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def film(out_dir, name, crop_filter, crf):
    """A seamless loop: [FADE..end] dissolving into [0..FADE]."""
    loop = DURATION - FADE
    graph = (
        "[0:v]trim=0:%(d)s,setpts=PTS-STARTPTS,%(crop)s,fps=24,format=yuv420p,split[a][b];"
        "[a]trim=%(f)s:%(d)s,setpts=PTS-STARTPTS[main];"
        "[b]trim=0:%(f)s,setpts=PTS-STARTPTS[head];"
        "[main][head]xfade=transition=fade:duration=%(f)s:offset=%(o)s[v]"
    ) % {"d": DURATION, "f": FADE, "o": round(loop - FADE, 3), "crop": crop_filter}
    mp4 = os.path.join(out_dir, name + ".mp4")
    run(["ffmpeg", "-y", "-v", "error", "-i", SRC, "-filter_complex", graph, "-map", "[v]",
         "-an", "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", mp4])
    # the first frame, shown before the film plays and instead of it
    webp = os.path.join(out_dir, name + ".webp")
    run(["ffmpeg", "-y", "-v", "error", "-i", mp4, "-frames:v", "1", "-c:v", "libwebp",
         "-quality", "72", webp])


def main():
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is needed: https://ffmpeg.org/")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "assets", "hero")
    os.makedirs(out_dir, exist_ok=True)
    film(out_dir, "hero", "scale=%d:%d" % WIDE, 26)
    # the strip: as tall as the film, PHONE wide in proportion, centred on PHONE_X
    w = "ih*%d/%d" % PHONE
    x = "max(0\\,min(iw-%s\\,iw*%s-%s/2))" % (w, PHONE_X, w)
    film(out_dir, "hero-phone", "crop=%s:ih:%s:0,scale=%d:%d" % (w, x, PHONE[0], PHONE[1]), 27)
    print("Wrote hero.mp4, hero-phone.mp4 and their first frames to", out_dir)


if __name__ == "__main__":
    main()
