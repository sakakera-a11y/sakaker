#!/usr/bin/env python3
"""Fetch fresh, unique YouTube video IDs for the six public library categories."""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

import requests

REPO = Path(__file__).resolve().parents[2]
HTML_PATH = REPO / "videos.html"
TARGETS = ("music", "doc", "cartoon", "movies", "sports", "education")
DATA_RE = re.compile(r"const DATA=(\{.*?\});const I18N=", re.S)
VIDEO_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
SESSION = requests.Session()
SESSION.headers.update({"User-Agent": "SakakerVideoLibraryBot/1.0 (+https://www.sakaker.co/)"})

def load_data(html: str):
    match = DATA_RE.search(html)
    if not match:
        raise RuntimeError("Could not locate the DATA object in videos.html")
    try:
        data = json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"DATA is not valid JSON: {exc}") from exc
    return match, data

def fetch_playlist(playlist_id: str):
    url = f"https://www.youtube.com/playlist?list={playlist_id}"
    cmd = [
        sys.executable, "-m", "yt_dlp", "--flat-playlist", "--dump-single-json",
        "--no-warnings", "--ignore-errors", url,
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=240)
    if result.returncode != 0 and not result.stdout.strip():
        raise RuntimeError(f"Unable to read source playlist {playlist_id}: {result.stderr[-500:]}")
    try:
        payload = json.loads(result.stdout)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Invalid playlist response for {playlist_id}") from exc
    return payload.get("entries") or []

def available_video(video_id: str) -> bool:
    # YouTube candidates come from live uploads playlists. Archive.org IDs
    # are accepted only after metadata confirms a playable MP4 file.
    return bool(
        VIDEO_ID_RE.fullmatch(video_id)
        or re.fullmatch(r"archive:[A-Za-z0-9._-]+", video_id)
        or re.fullmatch(r"commons:[0-9]+", video_id)
    )


ARCHIVE_TERMS = {
    "music": ["music", "concert", "classical music", "live performance"],
    "doc": ["documentary", "science documentary", "nature documentary", "history"],
    "cartoon": ["animation", "animated short", "cartoon"],
    "movies": ["feature film", "short film", "silent film", "public domain film"],
    "sports": ["sports", "football", "basketball", "athletics"],
    "education": ["educational film", "lecture", "science", "learning"],
}


def fetch_archive_fallback(category: str, used: set[str], needed: int):
    """Find openly licensed, directly playable Archive.org videos as fallback."""
    terms = ARCHIVE_TERMS[category]
    clauses = " OR ".join(
        f'title:"{term}" OR subject:"{term}"' for term in terms
    )
    params = {
        "q": f"mediatype:movies AND ({clauses})",
        "fl[]": ["identifier", "title"],
        "rows": 100,
        "page": 1,
        "output": "json",
        "sort[]": "downloads desc",
    }
    response = SESSION.get(
        "https://archive.org/advancedsearch.php", params=params, timeout=35
    )
    response.raise_for_status()
    docs = response.json().get("response", {}).get("docs", [])
    found = []
    for doc in docs:
        identifier = doc.get("identifier", "")
        video_id = f"archive:{identifier}"
        title = (doc.get("title") or "").strip()
        if not identifier or not title or video_id in used:
            continue
        if not re.fullmatch(r"[A-Za-z0-9._-]+", identifier):
            continue
        try:
            meta_response = SESSION.get(
                f"https://archive.org/metadata/{identifier}", timeout=25
            )
            meta_response.raise_for_status()
            metadata = meta_response.json()
        except (requests.RequestException, ValueError):
            continue
        meta = metadata.get("metadata") or {}
        license_url = str(meta.get("licenseurl") or meta.get("license_url") or "").lower()
        rights = str(meta.get("rights") or "").lower()
        openly_licensed = (
            "creativecommons.org/licenses/" in license_url
            or "creativecommons.org/publicdomain/" in license_url
            or "public domain" in rights
        )
        if not openly_licensed:
            continue
        files = metadata.get("files") or []
        has_video = any(
            str(item.get("name", "")).lower().endswith((".mp4", ".ogv", ".webm"))
            and item.get("name")
            for item in files
        )
        if not has_video:
            continue
        found.append({
            "ar": title,
            "en": title,
            "id": video_id,
            "url": f"https://archive.org/embed/{identifier}",
            "source": "archive.org",
        })
        used.add(video_id)
        if len(found) >= needed:
            break
        time.sleep(0.15)
    return found

def fetch_commons_fallback(category: str, used: set[str], needed: int):
    """Search Wikimedia Commons for freely licensed playable video files."""
    terms = ARCHIVE_TERMS[category]
    query = "filemime:video/mp4 (" + " OR ".join(terms) + ")"
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": query,
        "gsrnamespace": 6,
        "gsrlimit": 50,
        "prop": "imageinfo",
        "iiprop": "url|mime|extmetadata",
    }
    response = SESSION.get(
        "https://commons.wikimedia.org/w/api.php",
        params=params,
        timeout=35,
    )
    response.raise_for_status()
    pages = (response.json().get("query") or {}).get("pages") or {}
    found = []
    for page in pages.values():
        page_id = page.get("pageid")
        title = (page.get("title") or "").removeprefix("File:").strip()
        video_id = f"commons:{page_id}" if page_id else ""
        info = (page.get("imageinfo") or [{}])[0]
        mime = str(info.get("mime") or "").lower()
        url = info.get("url") or ""
        metadata = info.get("extmetadata") or {}
        license_name = str((metadata.get("LicenseShortName") or {}).get("value") or "").lower()
        license_url = str((metadata.get("LicenseUrl") or {}).get("value") or "").lower()
        allowed = (
            "cc0" in license_name
            or "public domain" in license_name
            or "cc by" in license_name
            or "creativecommons.org/licenses/" in license_url
            or "creativecommons.org/publicdomain/" in license_url
        )
        if (
            not video_id or video_id in used or not title or not url
            or not mime.startswith("video/") or not allowed
        ):
            continue
        found.append({
            "ar": title,
            "en": title,
            "id": video_id,
            "url": url,
            "source": "Wikimedia Commons",
        })
        used.add(video_id)
        if len(found) >= needed:
            break
    return found


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--history-file", default="video-library-history.json")
    args = parser.parse_args()

    html = HTML_PATH.read_text(encoding="utf-8")
    match, data = load_data(html)
    for key in TARGETS:
        if key not in data or not isinstance(data[key].get("seeds"), list):
            raise RuntimeError(f"Missing target category or seeds: {key}")

    history_path = REPO / args.history_file
    if history_path.exists():
        history = json.loads(history_path.read_text(encoding="utf-8"))
    else:
        history = {"used_ids": []}
    used = set(history.get("used_ids", []))

    playlist_ids = []
    for key in TARGETS:
        # Keep source playlists separately from displayed videos. The daily
        # refresh replaces seed entries, so playlist metadata must not live
        # only inside those replaceable entries.
        source_ids = data[key].get("sources") or [
            seed.get("list") for seed in data[key]["seeds"] if seed.get("list")
        ]
        if not source_ids:
            raise RuntimeError(f"Missing persistent source playlists for {key}")
        for pid in source_ids:
            if pid not in playlist_ids:
                if not re.fullmatch(r"UU[A-Za-z0-9_-]{22}", pid):
                    raise RuntimeError(f"Unexpected uploads playlist ID in {key}: {pid}")
                playlist_ids.append(pid)

    playlist_cache = {}
    # Fetch a small number of independent source playlists concurrently.
    # This preserves every configured source while avoiding a long serial wait.
    with ThreadPoolExecutor(max_workers=3) as executor:
        futures = {
            executor.submit(fetch_playlist, pid): pid
            for pid in playlist_ids
        }
        for future in as_completed(futures):
            pid = futures[future]
            print(f"Finished reading source playlist {pid}", flush=True)
            try:
                playlist_cache[pid] = future.result()
            except (RuntimeError, subprocess.TimeoutExpired) as exc:
                print(f"::warning::Source {pid} unavailable: {exc}", flush=True)
                playlist_cache[pid] = []

    # Mark the currently displayed playlist entries as already used before
    # selecting replacements, preventing the first run from recycling them.
    for key in TARGETS:
        for seed in data[key]["seeds"]:
            pid, index = seed.get("list"), seed.get("index", 0)
            if pid and isinstance(index, int) and 0 <= index < len(playlist_cache.get(pid, [])):
                entry = playlist_cache[pid][index] or {}
                old_id = entry.get("id")
                if old_id and VIDEO_ID_RE.fullmatch(old_id):
                    used.add(old_id)
            if seed.get("id"):
                used.add(seed["id"])

    newly_selected = []
    published_ids = set()
    for key in TARGETS:
        chosen = []
        local_seen = set()
        # The selected seed records intentionally contain only title and ID.
        # Read persistent source playlists from the category-level "sources"
        # field so subsequent daily runs still know where to fetch fresh videos.
        source_order = list(dict.fromkeys(
            data[key].get("sources") or [
                seed.get("list") for seed in data[key]["seeds"] if seed.get("list")
            ]
        ))

        for pid in source_order:
            for entry in playlist_cache.get(pid, []):
                if not entry:
                    continue
                video_id = entry.get("id")
                title = (entry.get("title") or "").strip()
                if not video_id or not title or video_id in used or video_id in local_seen:
                    continue
                if not available_video(video_id):
                    continue
                local_seen.add(video_id)
                used.add(video_id)
                chosen.append({"ar": title, "en": title, "id": video_id})
                newly_selected.append(video_id)
                time.sleep(0.12)

        if not chosen:
            for fallback in (fetch_archive_fallback, fetch_commons_fallback):
                try:
                    fresh = fallback(key, used, 25)
                except (requests.RequestException, ValueError) as exc:
                    print(f"::warning::{key}: {fallback.__name__}: {exc}", flush=True)
                    continue
                chosen.extend(fresh)
                local_seen.update(item["id"] for item in fresh)
                newly_selected.extend(item["id"] for item in fresh)
                if chosen:
                    break

        # Keep every newly discovered unique item; there is deliberately no
        # fixed per-category target. If a source has no fresh entries, retain
        # the currently published entries rather than emptying the category.
        retained = []
        retained_ids = set(local_seen)
        for old_seed in data[key]["seeds"]:
            old_id = old_seed.get("id")
            if not old_id or old_id in retained_ids or old_id in published_ids:
                continue
            retained.append(old_seed)
            retained_ids.add(old_id)
        chosen.extend(retained)
        if not chosen:
            raise RuntimeError(f"No playable ID records available for {key}; preserving published library")
        published_ids.update(item["id"] for item in chosen)
        data[key]["seeds"] = chosen
        print(
            f"{key}: selected {len(newly_selected)} fresh videos; "
            f"retained {len(chosen) - len(newly_selected)} existing entries "
            f"(total {len(chosen)})",
            flush=True,
        )

    if not newly_selected and not any(playlist_cache.values()):
        raise RuntimeError("All video sources unavailable; preserving published library and refresh date")

    # Ensure only the six requested seed arrays changed in the DATA structure.
    rebuilt = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    new_html = html[:match.start(1)] + rebuilt + html[match.end(1):]

    # Re-parse and validate the final DATA block before writing anything.
    _, verified = load_data(new_html)
    all_new = []
    for key in TARGETS:
        seeds = verified[key]["seeds"]
        ids = [item.get("id") for item in seeds]
        if len(set(ids)) != len(ids) or any(not x for x in ids):
            raise RuntimeError(f"Final validation failed for {key}: missing or duplicate IDs")
        all_new.extend(ids)
    if len(all_new) != len(set(all_new)):
        raise RuntimeError("Duplicate video IDs found across target categories")

    # Protected sections must remain byte-for-byte identical at the data level.
    for key, original in json.loads(match.group(1)).items():
        if key not in TARGETS and verified[key] != original:
            raise RuntimeError(f"Protected category changed unexpectedly: {key}")

    history["used_ids"] = sorted(used)
    # Record the time of the latest fully successful daily check, even when
    # every selected video is unchanged and there is no new content to publish.
    checked_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    date_pattern = r'(<p\b[^>]*\bid="libraryUpdateDate"[^>]*\bdata-updated-at=")[^"]*(")'
    new_html, date_count = re.subn(date_pattern, lambda m: m.group(1) + checked_at + m.group(2), new_html, count=1)
    if date_count != 1:
        raise RuntimeError("Could not locate the video-library successful-refresh date marker")

    history["used_ids"] = sorted(used)
    history["updated_at"] = checked_at
    HTML_PATH.write_text(new_html, encoding="utf-8")
    history_path.write_text(json.dumps(history, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Updated videos.html with {len(newly_selected)} unique video IDs.")
    print(f"History now contains {len(history['used_ids'])} IDs.")

if __name__ == "__main__":
    main()
