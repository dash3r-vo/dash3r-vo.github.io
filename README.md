# Dash3R project page

Source for **https://dash3r-vo.github.io/** (Dash3R: Learning and Evaluating In-the-wild Dashcam Odometry).

The repo is **private until the arXiv post**: GitHub Pages only serves public repos on our plan, so the site goes live when we make this repo public.

## Preview locally

```bash
git clone git@github.com:dash3r-vo/dash3r-vo.github.io.git
cd dash3r-vo.github.io
python3 -m http.server 8000   # then open http://localhost:8000
```

## Workflow

`main` is what goes live. Each pass happens on its own branch and is merged into `main` when done:

1. **Eric**: assets + first draft (`draft`)
2. **Sam**: review pass (`review`)
3. **Puj**: polish (`polish`)

Pull `main` before starting a pass, so you build on the previous one.

## Assets

- **Raw material** (full-res renders, source clips, figure sources) goes on Drive, not here: everything pushed stays in git history forever.
- **This repo** holds only web-ready files the page actually shows, under `media/`.
- Videos: H.264 `.mp4`, roughly 20 MB or less each (GitHub rejects files over 100 MB, and Pages cannot serve Git LFS files). Keep the whole site under about 1 GB.
