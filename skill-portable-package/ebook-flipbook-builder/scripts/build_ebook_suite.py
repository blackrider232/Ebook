import argparse
import base64
import io
import json
import os
import re
import shutil
import struct
import subprocess
import tempfile
import time
import zipfile
import zlib

import pymupdf
from PIL import Image

SKILL_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES_DIR = os.path.join(SKILL_ROOT, "resources")

HIGH_EDGE = 1800
STANDALONE_EDGE = 1350
THUMB_EDGE = 320


def resolve_page_slices(doc, auto_split_spreads: bool):
    """Yield (page, clip_rect) pairs, optionally splitting double-width InDesign spreads."""
    first_w = doc[0].rect.width
    slices = []
    for idx, page in enumerate(doc):
        r = page.rect
        if auto_split_spreads and idx > 0 and r.width > first_w * 1.65:
            mid = r.x0 + r.width * 0.5
            slices.append((page, pymupdf.Rect(r.x0, r.y0, mid, r.y1)))
            slices.append((page, pymupdf.Rect(mid, r.y0, r.x1, r.y1)))
        else:
            slices.append((page, r))
    return slices


def extract_all_languages(project_dir: str, cfg: dict):
    dist_dir = os.path.join(project_dir, "dist")
    auto_split = bool(cfg.get("autoSplitSpreads", False))
    detected_counts = {}
    detected_aspect = None
    img_dims = (HIGH_EDGE, HIGH_EDGE)

    for lang, lcfg in cfg["languages"].items():
        pdf_rel = lcfg["pdfSource"]
        pdf_path = pdf_rel if os.path.isabs(pdf_rel) else os.path.join(project_dir, pdf_rel)
        if not os.path.exists(pdf_path) or os.path.getsize(pdf_path) < 1024:
            raise RuntimeError(f"Missing or empty PDF for '{lang}': {pdf_path}")

        t0 = time.time()
        out_pages = os.path.join(dist_dir, "pages", lang)
        out_thumbs = os.path.join(dist_dir, "thumbs", lang)
        os.makedirs(out_pages, exist_ok=True)
        os.makedirs(out_thumbs, exist_ok=True)

        # Clean stale pages if page count decreased
        for folder in (out_pages, out_thumbs):
            for old in os.listdir(folder):
                if old.endswith(".webp"):
                    os.remove(os.path.join(folder, old))

        doc = pymupdf.open(pdf_path)
        slices = resolve_page_slices(doc, auto_split)
        detected_counts[lang] = len(slices)

        total_bytes = 0
        for i, (page, clip_r) in enumerate(slices):
            pnum = i + 1
            aspect = clip_r.width / clip_r.height
            if detected_aspect is None:
                detected_aspect = round(aspect, 4)

            longest = max(clip_r.width, clip_r.height)
            scale = HIGH_EDGE / longest
            pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), clip=clip_r, alpha=False)
            img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
            img_dims = (pix.width, pix.height)

            high_p = os.path.join(out_pages, f"p{pnum:02d}.webp")
            img.save(high_p, format="WEBP", quality=84, method=4)
            total_bytes += os.path.getsize(high_p)

            if aspect >= 1.0:
                tw, th = THUMB_EDGE, max(1, round(THUMB_EDGE / aspect))
            else:
                tw, th = max(1, round(THUMB_EDGE * aspect)), THUMB_EDGE
            thumb = img.resize((tw, th), Image.Resampling.LANCZOS)
            thumb.save(os.path.join(out_thumbs, f"p{pnum:02d}.webp"), format="WEBP", quality=78, method=4)

        print(f"[{lang.upper()}] Extracted {len(slices)} pages in {time.time()-t0:.1f}s ({total_bytes/(1024*1024):.2f} MB)")

    counts = set(detected_counts.values())
    if len(counts) > 1:
        raise RuntimeError(f"Page count mismatch across languages: {detected_counts}")

    total_pages = next(iter(counts))
    cfg["totalPages"] = total_pages
    cfg["pageAspect"] = cfg.get("pageAspect") or detected_aspect or 1.0
    return total_pages, cfg["pageAspect"], img_dims


def assemble_dist_web_app(project_dir: str, cfg: dict, img_dims: tuple):
    dist_dir = os.path.join(project_dir, "dist")
    os.makedirs(dist_dir, exist_ok=True)

    shutil.copyfile(os.path.join(RES_DIR, "styles.css"), os.path.join(dist_dir, "styles.css"))
    shutil.copyfile(os.path.join(RES_DIR, "flipbook.js"), os.path.join(dist_dir, "flipbook.js"))

    # Write book-config.js (strip local pdfSource paths from public web config)
    public_langs = {}
    for lk, lv in cfg["languages"].items():
        public_langs[lk] = {k: v for k, v in lv.items() if k != "pdfSource"}

    web_cfg = {
        "totalPages": cfg["totalPages"],
        "pageAspect": cfg["pageAspect"],
        "defaultLang": cfg.get("defaultLang") or next(iter(cfg["languages"].keys())),
        "assetVersion": str(cfg.get("assetVersion") or int(time.time())),
        "languages": public_langs,
        "chapters": cfg.get("chapters") or [{"page": 1, "vi": "Bìa trước", "en": "Front Cover"}],
    }

    book_cfg_js = f"window.BOOK_CONFIG = {json.dumps(web_cfg, ensure_ascii=False, indent=2)};\n"
    with open(os.path.join(dist_dir, "book-config.js"), "w", encoding="utf-8") as f:
        f.write(book_cfg_js)

    default_lang = web_cfg["defaultLang"]
    dlang_cfg = web_cfg["languages"][default_lang]
    ver = web_cfg["assetVersion"]

    with open(os.path.join(RES_DIR, "index.template.html"), "r", encoding="utf-8") as f:
        tpl = f.read()

    replacements = {
        "{{INITIAL_TITLE}}": dlang_cfg.get("htmlTitle", "E-Brochure"),
        "{{INITIAL_DOC_TITLE}}": dlang_cfg.get("docTitle", "E-BROCHURE"),
        "{{INITIAL_DOC_SUBTITLE}}": dlang_cfg.get("docSubtitle", ""),
        "{{ASSET_VERSION}}": ver,
        "{{IMG_W}}": str(img_dims[0]),
        "{{IMG_H}}": str(img_dims[1]),
        "{{TOTAL_PAGES}}": str(web_cfg["totalPages"]),
        "{{FIRST_COVER_SRC}}": f"pages/{default_lang}/p01.webp?v={ver}",
    }
    for k, v in replacements.items():
        tpl = tpl.replace(k, v)

    with open(os.path.join(dist_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(tpl)

    # GitHub Pages workflow & .gitignore
    wf_dir = os.path.join(project_dir, ".github", "workflows")
    os.makedirs(wf_dir, exist_ok=True)
    shutil.copyfile(os.path.join(RES_DIR, "pages.workflow.yml"), os.path.join(wf_dir, "pages.yml"))

    gitignore_p = os.path.join(project_dir, ".gitignore")
    if not os.path.exists(gitignore_p):
        with open(gitignore_p, "w", encoding="utf-8") as f:
            f.write(".venv/\n__pycache__/\n*.pyc\n.DS_Store\nThumbs.db\ndesktop.ini\nsource/*.pdf\nusb-portable/\n")

    return web_cfg


def render_inline_html(dist_dir: str, out_path: str, inline_dict: dict, default_lang: str):
    with open(os.path.join(dist_dir, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()
    with open(os.path.join(dist_dir, "styles.css"), "r", encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(dist_dir, "book-config.js"), "r", encoding="utf-8") as f:
        bcfg = f.read()
    with open(os.path.join(dist_dir, "flipbook.js"), "r", encoding="utf-8") as f:
        js = f.read()

    first_cover = inline_dict[default_lang][1]
    html = re.sub(r'<link rel="stylesheet" href="styles\.css[^"]*">', lambda _: f"<style>\n{css}\n</style>", html)
    html = re.sub(r'src="pages/[^"]+/p01\.webp[^"]*"', lambda _: f'src="{first_cover}"', html)
    html = re.sub(r'<script src="book-config\.js[^"]*"></script>\s*', "", html)

    payload = (
        "<script>\n"
        f"{bcfg}\n"
        f"window.INLINE_BOOK_DATA = {json.dumps(inline_dict, separators=(',', ':'))};\n"
        "</script>\n"
        f"<script>\n{js}\n</script>"
    )
    html = re.sub(r'<script src="flipbook\.js[^"]*"></script>', lambda _: payload, html)

    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"[Standalone HTML] {os.path.basename(out_path)}: {os.path.getsize(out_path)/(1024*1024):.2f} MB")


def build_compact_standalone(project_dir: str, web_cfg: dict):
    dist_dir = os.path.join(project_dir, "dist")
    out_dir = os.path.join(project_dir, "standalone")
    os.makedirs(out_dir, exist_ok=True)
    slug = web_cfg.get("slug", "Ebook-Flipbook")
    total_pages = web_cfg["totalPages"]
    aspect = web_cfg["pageAspect"]

    if aspect >= 1.0:
        sw, sh = STANDALONE_EDGE, max(1, round(STANDALONE_EDGE / aspect))
    else:
        sw, sh = max(1, round(STANDALONE_EDGE * aspect)), STANDALONE_EDGE

    encoded = {}
    for lang in web_cfg["languages"].keys():
        encoded[lang] = {}
        for p in range(1, total_pages + 1):
            src_p = os.path.join(dist_dir, "pages", lang, f"p{p:02d}.webp")
            with Image.open(src_p) as im:
                resized = im.resize((sw, sh), Image.Resampling.LANCZOS)
                buf = io.BytesIO()
                resized.save(buf, format="WEBP", quality=78, method=4)
                b64 = base64.b64encode(buf.getvalue()).decode("ascii")
                encoded[lang][p] = f"data:image/webp;base64,{b64}"

        render_inline_html(dist_dir, os.path.join(out_dir, f"{slug}-{lang.upper()}.html"), {lang: encoded[lang]}, lang)

    if len(encoded) > 1:
        render_inline_html(dist_dir, os.path.join(out_dir, f"{slug}-SongNgu.html"), encoded, web_cfg["defaultLang"])


def make_png_icon_bytes(size: int) -> bytes:
    rows = []
    cx = (size - 1) / 2.0
    cy = (size - 1) / 2.0
    r_corner = size * 0.22
    pad = size * 0.06
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            dx = max(abs(x - cx) - (size / 2.0 - pad - r_corner), 0.0)
            dy = max(abs(y - cy) - (size / 2.0 - pad - r_corner), 0.0)
            dist = (dx * dx + dy * dy) ** 0.5 - r_corner
            if dist > 0.8:
                row.extend((0, 0, 0, 0))
                continue
            alpha = 255 if dist < -0.6 else int(255 * (0.8 - dist) / 1.4)
            t = y / max(1, size - 1)
            r = int(43 * (1 - t) + 20 * t)
            g = int(79 * (1 - t) + 39 * t)
            b = int(162 * (1 - t) + 88 * t)
            if dist > -size * 0.055:
                r, g, b = 226, 179, 84
            nx = (x - cx) / size
            ny = (y - cy) / size
            arch = 0.035 * (1.0 - ((abs(nx) - 0.16) / 0.14) ** 2) if 0.025 <= abs(nx) <= 0.30 else 0.0
            if 0.025 <= abs(nx) <= 0.30 and (-0.22 - arch) <= ny <= (0.20 - arch):
                is_edge = abs(nx) > 0.265 or abs(nx) < 0.055 or ny < (-0.185 - arch) or ny > (0.165 - arch)
                r, g, b = (253, 230, 138) if is_edge else (248, 250, 252)
            elif abs(nx) < 0.025 and -0.20 <= ny <= 0.23:
                r, g, b = 226, 179, 84
            row.extend((r, g, b, alpha))
        rows.append(bytes(row))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b"")


def write_ico_file(ico_path: str):
    sizes = [32, 48, 256]
    pngs = [make_png_icon_bytes(s) for s in sizes]
    header = struct.pack("<HHH", 0, 1, len(sizes))
    offset = 6 + 16 * len(sizes)
    entries = []
    for s, data in zip(sizes, pngs):
        dim = 0 if s == 256 else s
        entries.append(struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(data), offset))
        offset += len(data)
    with open(ico_path, "wb") as f:
        f.write(header + b"".join(entries) + b"".join(pngs))


CSHARP_PORTABLE_TEMPLATE = r"""
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("E-Brochure Flipbook Portable")]
[assembly: AssemblyProduct("Antigravity 3D Ebook Flipbook")]
[assembly: AssemblyVersion("1.2.0.0")]

namespace EbookFlipbookPortable
{
    static class Program
    {
        private static readonly Dictionary<string, byte[]> Assets = new Dictionary<string, byte[]>(StringComparer.OrdinalIgnoreCase);
        private static volatile bool Running = true;
        private static TcpListener Listener;
        private static readonly Stopwatch Clock = Stopwatch.StartNew();
        private static long LastHeartbeatMs = 0;
        private static long CloseRequestedAtMs = -1;
        private static volatile bool PageEverServed = false;

        private const string HeartbeatScript = @"
<script>
(function(){
  var ping = function(){
    fetch('/__heartbeat?t=' + Date.now(), { cache: 'no-store', keepalive: true }).catch(function(){});
  };
  ping();
  setInterval(ping, 2500);
  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'visible') ping();
  });
  window.addEventListener('pagehide', function(){
    try {
      if (navigator.sendBeacon) navigator.sendBeacon('/__closed', '1');
      else fetch('/__closed?t=' + Date.now(), { keepalive: true });
    } catch (_) {}
  });
})();
</script>
</body>";

        [STAThread]
        static int Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            bool isSelfTest = args != null && args.Length > 0 && args[0] == "--self-test";

            try { LoadEmbeddedAssets(); }
            catch (Exception ex)
            {
                if (isSelfTest) { Console.Error.WriteLine("LOAD_FAIL: " + ex.Message); return 2; }
                MessageBox.Show("Không thể nạp dữ liệu Ebook: " + ex.Message, "Ebook Portable", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }

            Listener = new TcpListener(IPAddress.Loopback, 0);
            Listener.Start(128);
            int port = ((IPEndPoint)Listener.LocalEndpoint).Port;
            Interlocked.Exchange(ref LastHeartbeatMs, Clock.ElapsedMilliseconds);

            Thread serverThread = new Thread(ServerLoop) { IsBackground = true };
            serverThread.Start();

            string url = "http://127.0.0.1:" + port + "/";
            string chromiumExe = FindChromiumBrowser();

            if (isSelfTest)
            {
                try
                {
                    using (WebClient wc = new WebClient())
                    {
                        string htmlStr = Encoding.UTF8.GetString(wc.DownloadData(url));
                        byte[] js = wc.DownloadData(url + "flipbook.js?v=test");
                        byte[] cfg = wc.DownloadData(url + "book-config.js?v=test");
                        byte[] hb = wc.DownloadData(url + "__heartbeat");
                        if (!htmlStr.Contains("/__heartbeat") || js.Length < 1000 || cfg.Length < 20 || hb.Length == 0)
                            return 3;
                    }
                    if (args.Length > 1 && !string.IsNullOrEmpty(args[1]))
                        File.WriteAllText(args[1], string.Format("SELF_TEST_OK | Assets={0} | Port={1}", Assets.Count, port), Encoding.UTF8);
                    return 0;
                }
                finally { Running = false; try { Listener.Stop(); } catch { } }
            }

            try
            {
                if (!string.IsNullOrEmpty(chromiumExe))
                {
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = chromiumExe,
                        Arguments = string.Format("--app=\"{0}\" --proxy-bypass-list=\"<-loopback>\" --no-first-run --no-default-browser-check --window-size=1440,900 --start-maximized", url),
                        UseShellExecute = false
                    });
                }
                else { Process.Start(url); }
            }
            catch (Exception ex)
            {
                MessageBox.Show("Không thể mở cửa sổ trình chiếu: " + ex.Message, "Ebook Portable", MessageBoxButtons.OK, MessageBoxIcon.Error);
                Running = false;
                try { Listener.Stop(); } catch { }
                return 1;
            }

            while (Running)
            {
                Thread.Sleep(400);
                long now = Clock.ElapsedMilliseconds;
                long closeReq = Interlocked.Read(ref CloseRequestedAtMs);
                long lastBeat = Interlocked.Read(ref LastHeartbeatMs);
                if (!PageEverServed) { if (now > 60000) break; continue; }
                if (closeReq > 0 && (now - closeReq) >= 3500) break;
                if ((now - lastBeat) > 180000) break;
            }

            Running = false;
            try { Listener.Stop(); } catch { }
            return 0;
        }

        private static void LoadEmbeddedAssets()
        {
            using (Stream res = Assembly.GetExecutingAssembly().GetManifestResourceStream("EbookAssets.zip"))
            using (ZipArchive archive = new ZipArchive(res, ZipArchiveMode.Read))
            {
                foreach (ZipArchiveEntry entry in archive.Entries)
                {
                    if (string.IsNullOrEmpty(entry.Name)) continue;
                    string key = entry.FullName.Replace('\\', '/').TrimStart('/');
                    using (Stream es = entry.Open())
                    using (MemoryStream ms = new MemoryStream())
                    {
                        es.CopyTo(ms);
                        byte[] raw = ms.ToArray();
                        if (string.Equals(key, "index.html", StringComparison.OrdinalIgnoreCase))
                        {
                            string html = Encoding.UTF8.GetString(raw);
                            int idx = html.LastIndexOf("</body>", StringComparison.OrdinalIgnoreCase);
                            html = idx >= 0 ? html.Substring(0, idx) + HeartbeatScript + html.Substring(idx + 7) : html + HeartbeatScript;
                            raw = Encoding.UTF8.GetBytes(html);
                        }
                        Assets[key] = raw;
                    }
                }
            }
        }

        private static string FindChromiumBrowser()
        {
            string[] candidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
                @"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                @"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Google\Chrome\Application\chrome.exe")
            };
            foreach (string p in candidates) if (!string.IsNullOrEmpty(p) && File.Exists(p)) return p;
            foreach (string exe in new string[] { "msedge.exe", "chrome.exe" })
            {
                try
                {
                    using (RegistryKey k = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
                    {
                        string val = k != null ? k.GetValue(null) as string : null;
                        if (!string.IsNullOrEmpty(val) && File.Exists(val)) return val;
                    }
                }
                catch { }
            }
            return null;
        }

        private static void ServerLoop()
        {
            while (Running)
            {
                try
                {
                    TcpClient client = Listener.AcceptTcpClient();
                    client.NoDelay = true;
                    ThreadPool.QueueUserWorkItem(HandleClient, client);
                }
                catch { if (!Running) break; }
            }
        }

        private static void HandleClient(object state)
        {
            using (TcpClient client = (TcpClient)state)
            using (NetworkStream ns = client.GetStream())
            {
                client.ReceiveTimeout = 5000;
                client.SendTimeout = 15000;
                try
                {
                    string requestLine = ReadAsciiLine(ns);
                    if (string.IsNullOrEmpty(requestLine)) return;
                    while (!string.IsNullOrEmpty(ReadAsciiLine(ns))) { }
                    string[] parts = requestLine.Split(' ');
                    if (parts.Length < 2) return;
                    string rawPath = parts[1];
                    int qIdx = rawPath.IndexOf('?');
                    if (qIdx >= 0) rawPath = rawPath.Substring(0, qIdx);
                    rawPath = Uri.UnescapeDataString(rawPath).TrimStart('/');

                    if (string.Equals(rawPath, "__heartbeat", StringComparison.OrdinalIgnoreCase))
                    {
                        PageEverServed = true;
                        Interlocked.Exchange(ref LastHeartbeatMs, Clock.ElapsedMilliseconds);
                        Interlocked.Exchange(ref CloseRequestedAtMs, -1);
                        byte[] ok = Encoding.ASCII.GetBytes("ok");
                        WriteHeader(ns, "200 OK", "text/plain", ok.Length);
                        ns.Write(ok, 0, ok.Length);
                        return;
                    }
                    if (string.Equals(rawPath, "__closed", StringComparison.OrdinalIgnoreCase))
                    {
                        Interlocked.Exchange(ref CloseRequestedAtMs, Clock.ElapsedMilliseconds);
                        byte[] bye = Encoding.ASCII.GetBytes("bye");
                        WriteHeader(ns, "200 OK", "text/plain", bye.Length);
                        ns.Write(bye, 0, bye.Length);
                        return;
                    }
                    if (string.IsNullOrEmpty(rawPath)) rawPath = "index.html";
                    PageEverServed = true;
                    Interlocked.Exchange(ref LastHeartbeatMs, Clock.ElapsedMilliseconds);
                    Interlocked.Exchange(ref CloseRequestedAtMs, -1);

                    byte[] body;
                    if (!Assets.TryGetValue(rawPath, out body))
                    {
                        byte[] nf = Encoding.UTF8.GetBytes("404 Not Found");
                        WriteHeader(ns, "404 Not Found", "text/plain; charset=utf-8", nf.Length);
                        ns.Write(nf, 0, nf.Length);
                        return;
                    }
                    WriteHeader(ns, "200 OK", GetMimeType(rawPath), body.Length);
                    ns.Write(body, 0, body.Length);
                }
                catch { }
            }
        }

        private static string ReadAsciiLine(Stream s)
        {
            StringBuilder sb = new StringBuilder(128);
            int b;
            while ((b = s.ReadByte()) != -1)
            {
                if (b == '\n') break;
                if (b != '\r') sb.Append((char)b);
                if (sb.Length > 4096) break;
            }
            return (b == -1 && sb.Length == 0) ? null : sb.ToString();
        }

        private static void WriteHeader(Stream s, string status, string contentType, int contentLength)
        {
            byte[] b = Encoding.ASCII.GetBytes(
                "HTTP/1.1 " + status + "\r\nContent-Type: " + contentType + "\r\nContent-Length: " + contentLength +
                "\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n");
            s.Write(b, 0, b.Length);
        }

        private static string GetMimeType(string path)
        {
            switch (Path.GetExtension(path).ToLowerInvariant())
            {
                case ".html": return "text/html; charset=utf-8";
                case ".css": return "text/css; charset=utf-8";
                case ".js": return "application/javascript; charset=utf-8";
                case ".webp": return "image/webp";
                case ".png": return "image/png";
                case ".svg": return "image/svg+xml";
                default: return "application/octet-stream";
            }
        }
    }
}
"""


def build_usb_suite(project_dir: str, web_cfg: dict):
    dist_dir = os.path.join(project_dir, "dist")
    usb_dir = os.path.join(project_dir, "usb-portable")
    os.makedirs(usb_dir, exist_ok=True)
    slug = web_cfg.get("slug", "Ebook-Flipbook")
    total_pages = web_cfg["totalPages"]

    # 1. Ultra-HD 1800px Single-File HTML (all languages lossless-embedded)
    inline_dict = {}
    for lang in web_cfg["languages"].keys():
        inline_dict[lang] = {}
        for p in range(1, total_pages + 1):
            webp_p = os.path.join(dist_dir, "pages", lang, f"p{p:02d}.webp")
            with open(webp_p, "rb") as f:
                inline_dict[lang][p] = f"data:image/webp;base64,{base64.b64encode(f.read()).decode('ascii')}"

    ultrahd_path = os.path.join(usb_dir, f"{slug}-UltraHD.html")
    render_inline_html(dist_dir, ultrahd_path, inline_dict, web_cfg["defaultLang"])

    # 2. Windows Portable .exe (compiled via built-in .NET Framework 4.x csc.exe)
    csc_path = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
    if os.name != "nt" or not os.path.exists(csc_path):
        print("[Portable EXE] Skipped (Windows csc.exe not present on this OS).")
        return

    out_exe = os.path.join(usb_dir, f"{slug}-Portable.exe")
    with tempfile.TemporaryDirectory() as tmp:
        zip_p = os.path.join(tmp, "dist.zip")
        ico_p = os.path.join(tmp, "ebook.ico")
        cs_p = os.path.join(tmp, "PortableLauncher.cs")
        report_p = os.path.join(tmp, "selftest.txt")

        with zipfile.ZipFile(zip_p, "w") as zf:
            for root, _, files in os.walk(dist_dir):
                for fname in sorted(files):
                    full_p = os.path.join(root, fname)
                    rel_p = os.path.relpath(full_p, dist_dir).replace("\\", "/")
                    comp = zipfile.ZIP_STORED if fname.endswith(".webp") else zipfile.ZIP_DEFLATED
                    zf.write(full_p, arcname=rel_p, compress_type=comp)

        write_ico_file(ico_p)
        with open(cs_p, "w", encoding="utf-8-sig") as f:
            f.write(CSHARP_PORTABLE_TEMPLATE)

        res = subprocess.run([
            csc_path, "/nologo", "/optimize+", "/target:winexe",
            f"/out:{out_exe}", f"/win32icon:{ico_p}", f"/resource:{zip_p},EbookAssets.zip",
            "/reference:System.dll", "/reference:System.Core.dll",
            "/reference:System.Windows.Forms.dll", "/reference:System.IO.Compression.dll",
            cs_p,
        ], capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"CSC compile error:\n{res.stdout}\n{res.stderr}")

        st = subprocess.run([out_exe, "--self-test", report_p], capture_output=True, text=True, timeout=20)
        report_txt = open(report_p, encoding="utf-8").read().strip() if os.path.exists(report_p) else "NO_REPORT"
        if st.returncode != 0 or "SELF_TEST_OK" not in report_txt:
            raise RuntimeError(f"Portable EXE self-test failed (code={st.returncode}): {report_txt}")
        print(f"[Portable EXE] {os.path.basename(out_exe)}: {os.path.getsize(out_exe)/(1024*1024):.2f} MB | {report_txt}")


def main():
    parser = argparse.ArgumentParser(description="Build complete 3D Ebook Flipbook Suite (Web + Compact HTML + Ultra-HD HTML + Windows Portable EXE).")
    parser.add_argument("--project-dir", required=True, help="Target project directory containing ebook.config.json")
    parser.add_argument("--skip-extract", action="store_true", help="Skip PDF->WebP extraction if dist/pages already extracted")
    args = parser.parse_args()

    proj = os.path.abspath(args.project_dir)
    cfg_path = os.path.join(proj, "ebook.config.json")
    if not os.path.exists(cfg_path):
        raise RuntimeError(f"Missing ebook.config.json in {proj}")

    with open(cfg_path, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    if not args.skip_extract:
        _, _, img_dims = extract_all_languages(proj, cfg)
    else:
        aspect = float(cfg.get("pageAspect", 1.0))
        img_dims = (HIGH_EDGE, round(HIGH_EDGE / aspect)) if aspect >= 1.0 else (round(HIGH_EDGE * aspect), HIGH_EDGE)

    web_cfg = assemble_dist_web_app(proj, cfg, img_dims)
    web_cfg["slug"] = cfg.get("slug", "Ebook-Flipbook")
    build_compact_standalone(proj, web_cfg)
    build_usb_suite(proj, web_cfg)
    print("=== ALL EBOOK DELIVERABLES BUILT SUCCESSFULLY ===")


if __name__ == "__main__":
    main()
