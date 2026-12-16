import argparse
import json
import os
import re
import sys
import urllib.request


def extract_folder_id(url_or_id: str) -> str:
    m = re.search(r"(?:folders/|id=)([a-zA-Z0-9_-]{15,})", url_or_id)
    if m:
        return m.group(1)
    return url_or_id.strip()


def inspect_and_download(folder_ref: str, download_dir: str = None):
    folder_id = extract_folder_id(folder_ref)
    embed_url = f"https://drive.google.com/embeddedfolderview?id={folder_id}#list"
    req = urllib.request.Request(embed_url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        html = resp.read().decode("utf-8", errors="ignore")

    entries = re.findall(r'<div class="flip-entry"[^>]*>.*?</a>\s*</div>', html, re.S)
    results = []

    if download_dir:
        os.makedirs(download_dir, exist_ok=True)

    for entry in entries:
        fid_m = re.search(r"file/d/([a-zA-Z0-9_-]{20,})", entry)
        title_m = re.search(r"flip-entry-title[^>]*>([^<]+)<", entry)
        if not fid_m:
            continue
        fid = fid_m.group(1)
        title = (title_m.group(1).strip() if title_m else f"{fid}.pdf")
        dl_url = f"https://drive.google.com/uc?export=download&id={fid}"

        probe_req = urllib.request.Request(dl_url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(probe_req, timeout=30) as r:
            cl_hdr = r.headers.get("Content-Length")
            ct = r.headers.get("Content-Type", "")
            if download_dir:
                body = r.read()
                magic = body[:4]
                size_bytes = len(body)
            else:
                head = r.read(16)
                magic = head[:4]
                size_bytes = int(cl_hdr) if cl_hdr and cl_hdr.isdigit() else len(head)

        is_valid_pdf = size_bytes > 1024 and magic == b"%PDF"
        saved_path = None
        if download_dir and is_valid_pdf:
            clean_name = re.sub(r"\s+\.pdf$", ".pdf", title, flags=re.I)
            saved_path = os.path.join(download_dir, clean_name)
            with open(saved_path, "wb") as f:
                f.write(body)

        results.append({
            "fileId": fid,
            "title": title,
            "downloadUrl": dl_url,
            "contentType": ct,
            "sizeBytes": size_bytes,
            "sizeMB": round(size_bytes / (1024 * 1024), 2),
            "validPdf": is_valid_pdf,
            "savedPath": saved_path,
        })

    print(json.dumps({"folderId": folder_id, "files": results}, ensure_ascii=False, indent=2))
    if any(not item["validPdf"] for item in results):
        sys.exit(2)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Inspect and optionally download PDFs from a shared Google Drive folder.")
    parser.add_argument("folder", help="Google Drive shared folder URL or folder ID")
    parser.add_argument("--download-to", default=None, help="Directory to save valid PDFs")
    args = parser.parse_args()
    inspect_and_download(args.folder, args.download_to)
