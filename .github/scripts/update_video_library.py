#!/usr/bin/env python3
"""Fetch fresh, unique YouTube video IDs for the six public library categories."""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import time
import unicodedata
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


# One-off replacement. Ordinary weekly publications continue to prepend.
REPLACEMENT_TIME = datetime(2026, 12, 24, 5, tzinfo=timezone.utc)


def title_key(title: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", title).casefold().split())


def replace_december_batch(data, pending, used):
    if set(data) != set(TARGETS) | {"religious", "general", "kitchen"}:
        raise RuntimeError("Unexpected category set; preserving library")
    if any(len(data[key]["seeds"]) != 130 for key in TARGETS):
        raise RuntimeError("Published library changed; review before replacing")

    seen_titles = set()
    for key, category in data.items():
        for item in category["seeds"]:
            if item.get("id"):
                used.add(item["id"])
            seen_titles.update(title_key(item.get(lang, "")) for lang in ("ar", "en"))

    expected = {"music": 68, "doc": 98, "cartoon": 86, "movies": 100, "sports": 100, "education": 99}
    replacements = {}
    for key in TARGETS:
        candidates = pending["categories"].get(key, [])
        if len(candidates) != 100:
            raise RuntimeError(f"Incomplete replacement batch: {key}")
        fresh = []
        for item in candidates:
            vid = item.get("id")
            titles = {title_key(item.get(lang, "")) for lang in ("ar", "en")}
            if not vid or not available_video(vid) or "" in titles:
                raise RuntimeError(f"Invalid replacement entry: {key}")
            if vid in used or titles & seen_titles:
                continue
            fresh.append(item)
            used.add(vid)
            seen_titles.update(titles)
        if len(fresh) != expected[key]:
            raise RuntimeError(f"Unexpected unique video count: {key}")
        replacements[key] = fresh

    for key, fresh in replacements.items():
        data[key]["seeds"] = fresh
        print(f"{key}: replacing old entries with {len(fresh)} unique videos")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--history-file", default="video-library-history.json")
    parser.add_argument("--mode", choices=("prepare", "publish"), required=True)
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

    pending_path = REPO / "video-library-pending.json"
    if args.mode == "publish":
        if not pending_path.exists():
            raise RuntimeError("Wednesday preparation is missing")
        pending = json.loads(pending_path.read_text(encoding="utf-8"))
        # Do not republish the December midnight releases during the Thursday morning run.
        if pending.get("release_at") in ("2026-12-23T21:00:00Z", "2026-12-30T21:00:00Z") and pending.get("categories") == {}:
            if history.get("updated_at") != pending["release_at"] or pending["release_at"] not in html:
                raise RuntimeError("Missing midnight release in library or history")
            print("Midnight release already present")
            return
        from datetime import timedelta
        prepared = datetime.fromisoformat(pending["prepared_at"])
        if not timedelta(0) <= datetime.now(timezone.utc) - prepared <= timedelta(hours=48):
            raise RuntimeError("Prepared videos are stale")
        now = datetime.now(timezone.utc)
        if prepared.astimezone(timezone.utc).date().isoformat() == "2026-12-23":
            if now < REPLACEMENT_TIME or now.date() != REPLACEMENT_TIME.date():
                raise RuntimeError("Replacement allowed only on Dec 24 from 08:00 Riyadh")
            replace_december_batch(data, pending, used)
        else:
            existing = {item.get("id") for key in TARGETS for item in data[key]["seeds"]}
            for key in TARGETS:
                fresh = []
                for item in pending["categories"].get(key, [])[:100]:
                    vid = item.get("id")
                    if vid and available_video(vid) and vid not in existing and vid not in used:
                        fresh.append(item)
                        existing.add(vid)
                        used.add(vid)
                data[key]["seeds"] = fresh + data[key]["seeds"]
                print(f"{key}: publishing {len(fresh)} new videos")
        rebuilt = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
        new_html = html[:match.start(1)] + rebuilt + html[match.end(1):]
        checked_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
        new_html, count = re.subn(r'(<p\b[^>]*\bid="libraryUpdateDate"[^>]*\bdata-updated-at=")[^"]*(")', lambda m: m.group(1) + checked_at + m.group(2), new_html, count=1)
        if count != 1:
            raise RuntimeError("Missing refresh date")
        _, verified = load_data(new_html)
        for key in data:
            if verified[key] != data[key]:
                raise RuntimeError(f"Final data validation failed: {key}")
        history.update(used_ids=sorted(used), updated_at=checked_at)
        HTML_PATH.write_text(new_html, encoding="utf-8")
        history_path.write_text(json.dumps(history, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        pending_path.unlink()
        return

    playlist_ids = []
    for key in TARGETS:
        # Keep source playlists separately from displayed videos. The weekly
        # refresh appends seed entries, so playlist metadata must not live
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
    prepared_categories = {}
    for key in TARGETS:
        chosen = []
        local_seen = set()
        # The selected seed records intentionally contain only title and ID.
        # Read persistent source playlists from the category-level "sources"
        # field so subsequent weekly runs still know where to fetch fresh videos.
        source_order = list(dict.fromkeys(
            data[key].get("sources") or [
                seed.get("list") for seed in data[key]["seeds"] if seed.get("list")
            ]
        ))

        for pid in source_order:
            if len(chosen) >= 100:
                break
            for entry in playlist_cache.get(pid, []):
                if len(chosen) >= 100:
                    break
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

        if len(chosen) < 100:
            for fallback in (fetch_archive_fallback, fetch_commons_fallback):
                try:
                    fresh = fallback(key, used, 100 - len(chosen))
                except (requests.RequestException, ValueError) as exc:
                    print(f"::warning::{key}: {fallback.__name__}: {exc}", flush=True)
                    continue
                chosen.extend(fresh)
                local_seen.update(item["id"] for item in fresh)
                newly_selected.extend(item["id"] for item in fresh)
                if len(chosen) >= 100:
                    break

        prepared_categories[key] = chosen
        print(f"{key}: prepared {len(chosen)} new videos", flush=True)

    if not newly_selected and not any(playlist_cache.values()):
        raise RuntimeError("All video sources unavailable; preserving published library")
    pending_path.write_text(json.dumps({"prepared_at": datetime.now(timezone.utc).isoformat(), "categories": prepared_categories}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__":
    main()
