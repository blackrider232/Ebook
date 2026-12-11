import base64
import io
import json
import os
import re
import struct
import subprocess
import tempfile
import zipfile
import zlib

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIST_DIR = os.path.join(BASE_DIR, "dist")
USB_DIR = os.path.join(BASE_DIR, "usb-portable")
os.makedirs(USB_DIR, exist_ok=True)


def build_ultrahd_single_html():
    """Embed native 1800x1800 WebP images directly with zero downscaling (~37 MB)."""
    inline_dict = {"vi": {}, "en": {}}
    for lang in ("vi", "en"):
        for p in range(1, 49):
            webp_path = os.path.join(DIST_DIR, "pages", lang, f"p{p:02d}.webp")
            with open(webp_path, "rb") as f:
                b64 = base64.b64encode(f.read()).decode("ascii")
            inline_dict[lang][p] = f"data:image/webp;base64,{b64}"

    with open(os.path.join(DIST_DIR, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()
    with open(os.path.join(DIST_DIR, "styles.css"), "r", encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(DIST_DIR, "flipbook.js"), "r", encoding="utf-8") as f:
        js = f.read()

    first_cover = inline_dict["vi"][1]
    html = re.sub(r'<link rel="stylesheet" href="styles\.css[^"]*">', lambda _: f"<style>\n{css}\n</style>", html)
    html = re.sub(r'src="pages/vi/p01\.webp[^"]*"', lambda _: f'src="{first_cover}"', html)

    payload_script = (
        "<script>\n"
        f"window.INLINE_BOOK_DATA = {json.dumps(inline_dict, separators=(',', ':'))};\n"
        "</script>\n"
        f"<script>\n{js}\n</script>"
    )
    html = re.sub(r'<script src="flipbook\.js[^"]*"></script>', lambda _: payload_script, html)

    out_path = os.path.join(USB_DIR, "Ebook-Brochure-HaNoi-2026-SongNgu-UltraHD.html")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"[UltraHD HTML] Built: {out_path} ({os.path.getsize(out_path) / (1024*1024):.2f} MB)")


def make_png_icon_bytes(size: int) -> bytes:
    """Generate a crisp Royal-Blue & Gold Open-Book emblem PNG in pure Python stdlib."""
    rows = []
    cx = (size - 1) / 2.0
    cy = (size - 1) / 2.0
    r_corner = size * 0.22
    pad = size * 0.06

    for y in range(size):
        row = bytearray([0])  # PNG filter type 0
        for x in range(size):
            # Rounded square SDF
            dx = max(abs(x - cx) - (size / 2.0 - pad - r_corner), 0.0)
            dy = max(abs(y - cy) - (size / 2.0 - pad - r_corner), 0.0)
            dist = (dx * dx + dy * dy) ** 0.5 - r_corner

            if dist > 0.8:
                row.extend((0, 0, 0, 0))
                continue

            alpha = 255 if dist < -0.6 else int(255 * (0.8 - dist) / 1.4)
            # Royal blue vertical gradient (#2b4fa2 -> #142758)
            t = y / max(1, size - 1)
            r = int(43 * (1 - t) + 20 * t)
            g = int(79 * (1 - t) + 39 * t)
            b = int(162 * (1 - t) + 88 * t)

            # Gold border ring
            if dist > -size * 0.055:
                r, g, b = 226, 179, 84

            # Stylized Gold Open Book Pages inside center
            nx = (x - cx) / size
            ny = (y - cy) / size
            in_book_y = -0.22 <= ny <= 0.22
            in_book_x = 0.025 <= abs(nx) <= 0.30
            arch = 0.035 * (1.0 - ((abs(nx) - 0.16) / 0.14) ** 2)
            if (-0.22 - arch) <= ny <= (0.20 - arch) and in_book_x:
                # Gold book outline & cream interior
                is_edge = (
                    abs(nx) > 0.265
                    or abs(nx) < 0.055
                    or ny < (-0.185 - arch)
                    or ny > (0.165 - arch)
                )
                if is_edge:
                    r, g, b = 253, 230, 138
                else:
                    r, g, b = 248, 250, 252
            elif abs(nx) < 0.025 and -0.20 <= ny <= 0.23:
                # Spine highlight
                r, g, b = 226, 179, 84

            row.extend((r, g, b, alpha))
        rows.append(bytes(row))

    raw = b"".join(rows)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw, 9)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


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


CSHARP_SOURCE = r"""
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

[assembly: AssemblyTitle("E-Brochure Hà Nội 2026 (Song ngữ Việt - Anh)")]
[assembly: AssemblyDescription("Ấn phẩm Xúc tiến Đầu tư Hà Nội 2026 - Bản Portable USB")]
[assembly: AssemblyCompany("SCE - Trung tâm Xúc tiến đầu tư và Hỗ trợ doanh nghiệp Hà Nội")]
[assembly: AssemblyProduct("E-Brochure Hà Nội 2026")]
[assembly: AssemblyVersion("1.1.2026.1211")]

namespace HaNoiEbookPortable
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
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/__closed', '1');
      } else {
        fetch('/__closed?t=' + Date.now(), { keepalive: true });
      }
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

            try
            {
                LoadEmbeddedAssets();
            }
            catch (Exception ex)
            {
                if (isSelfTest)
                {
                    Console.Error.WriteLine("LOAD_FAIL: " + ex.Message);
                    return 2;
                }
                MessageBox.Show("Không thể nạp dữ liệu Ebook: " + ex.Message, "E-Brochure Hà Nội 2026", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }

            Listener = new TcpListener(IPAddress.Loopback, 0);
            Listener.Start(128);
            int port = ((IPEndPoint)Listener.LocalEndpoint).Port;
            Interlocked.Exchange(ref LastHeartbeatMs, Clock.ElapsedMilliseconds);

            Thread serverThread = new Thread(ServerLoop);
            serverThread.IsBackground = true;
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
                        byte[] p1 = wc.DownloadData(url + "pages/vi/p01.webp?v=test");
                        byte[] p48 = wc.DownloadData(url + "pages/en/p48.webp?v=test");
                        byte[] hb = wc.DownloadData(url + "__heartbeat");
                        if (!htmlStr.Contains("/__heartbeat") || js.Length < 1000 || p1.Length < 1000 || p48.Length < 1000 || hb.Length == 0)
                            return 3;
                    }
                    string reportPath = args.Length > 1 ? args[1] : null;
                    string summary = string.Format("SELF_TEST_OK | Assets={0} | Port={1} | Browser={2}", Assets.Count, port, chromiumExe ?? "default");
                    if (!string.IsNullOrEmpty(reportPath)) File.WriteAllText(reportPath, summary, Encoding.UTF8);
                    return 0;
                }
                finally
                {
                    Running = false;
                    try { Listener.Stop(); } catch { }
                }
            }

            // Launch dedicated frameless App Window (works seamlessly even when Edge/Chrome is already running!)
            try
            {
                if (!string.IsNullOrEmpty(chromiumExe))
                {
                    ProcessStartInfo psi = new ProcessStartInfo
                    {
                        FileName = chromiumExe,
                        Arguments = string.Format(
                            "--app=\"{0}\" --proxy-bypass-list=\"<-loopback>\" --no-first-run --no-default-browser-check --window-size=1440,900 --start-maximized",
                            url),
                        UseShellExecute = false
                    };
                    Process.Start(psi);
                }
                else
                {
                    Process.Start(url);
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show("Không thể mở cửa sổ trình chiếu: " + ex.Message, "E-Brochure Hà Nội 2026", MessageBoxButtons.OK, MessageBoxIcon.Error);
                Running = false;
                try { Listener.Stop(); } catch { }
                return 1;
            }

            // Keep loopback server alive until the Ebook window closes!
            // - Before first page load: allow up to 60s for slow USB / cold browser startup.
            // - When window sends /__closed (on window [X]): wait 3.5s grace period so F5 Refresh cancels shutdown cleanly.
            // - While open (even minimized under Chromium 60s background timer throttling): 180s idle safety timeout.
            const long StartupGraceMs = 60000;
            const long CloseGraceMs = 3500;
            const long IdleTimeoutMs = 180000;

            while (Running)
            {
                Thread.Sleep(400);
                long now = Clock.ElapsedMilliseconds;
                long closeReq = Interlocked.Read(ref CloseRequestedAtMs);
                long lastBeat = Interlocked.Read(ref LastHeartbeatMs);

                if (!PageEverServed)
                {
                    if (now > StartupGraceMs) break;
                    continue;
                }

                if (closeReq > 0 && (now - closeReq) >= CloseGraceMs)
                {
                    // Window closed and was not an F5 refresh
                    break;
                }

                if ((now - lastBeat) > IdleTimeoutMs)
                {
                    break;
                }
            }

            Running = false;
            try { Listener.Stop(); } catch { }
            return 0;
        }

        private static void LoadEmbeddedAssets()
        {
            Assembly asm = Assembly.GetExecutingAssembly();
            using (Stream res = asm.GetManifestResourceStream("EbookAssets.zip"))
            {
                if (res == null) throw new InvalidOperationException("Missing EbookAssets.zip resource.");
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
                                if (idx >= 0)
                                {
                                    html = html.Substring(0, idx) + HeartbeatScript + html.Substring(idx + 7);
                                }
                                else
                                {
                                    html += HeartbeatScript;
                                }
                                raw = Encoding.UTF8.GetBytes(html);
                            }
                            Assets[key] = raw;
                        }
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

            foreach (string p in candidates)
            {
                if (!string.IsNullOrEmpty(p) && File.Exists(p)) return p;
            }

            string[] regNames = new string[] { "msedge.exe", "chrome.exe" };
            foreach (string exe in regNames)
            {
                try
                {
                    using (RegistryKey k = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
                    {
                        if (k != null)
                        {
                            string val = k.GetValue(null) as string;
                            if (!string.IsNullOrEmpty(val) && File.Exists(val)) return val;
                        }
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
                catch
                {
                    if (!Running) break;
                }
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

                    // Drain HTTP request headers cleanly directly from NetworkStream (no StreamReader buffer over-read)
                    while (true)
                    {
                        string hdrLine = ReadAsciiLine(ns);
                        if (string.IsNullOrEmpty(hdrLine)) break;
                    }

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

                    string mime = GetMimeType(rawPath);
                    WriteHeader(ns, "200 OK", mime, body.Length);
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
            if (b == -1 && sb.Length == 0) return null;
            return sb.ToString();
        }

        private static void WriteHeader(Stream s, string status, string contentType, int contentLength)
        {
            string hdr =
                "HTTP/1.1 " + status + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Content-Length: " + contentLength + "\r\n" +
                "Cache-Control: no-cache\r\n" +
                "Connection: close\r\n\r\n";
            byte[] b = Encoding.ASCII.GetBytes(hdr);
            s.Write(b, 0, b.Length);
        }

        private static string GetMimeType(string path)
        {
            string ext = Path.GetExtension(path).ToLowerInvariant();
            switch (ext)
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


def build_portable_exe():
    csc_path = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
    if not os.path.exists(csc_path):
        raise RuntimeError(f"csc.exe not found at {csc_path}")

    out_exe = os.path.join(USB_DIR, "Ebook-Brochure-HaNoi-2026-Portable.exe")

    with tempfile.TemporaryDirectory() as tmp:
        zip_path = os.path.join(tmp, "dist.zip")
        ico_path = os.path.join(tmp, "ebook.ico")
        cs_path = os.path.join(tmp, "PortableLauncher.cs")

        # 1. Pack dist/ into dist.zip
        with zipfile.ZipFile(zip_path, "w") as zf:
            for root, _, files in os.walk(DIST_DIR):
                for fname in sorted(files):
                    full_p = os.path.join(root, fname)
                    rel_p = os.path.relpath(full_p, DIST_DIR).replace("\\", "/")
                    compress = zipfile.ZIP_STORED if fname.endswith(".webp") else zipfile.ZIP_DEFLATED
                    zf.write(full_p, arcname=rel_p, compress_type=compress)

        # 2. Generate custom Royal-Blue & Gold icon
        write_ico_file(ico_path)

        # 3. Write C# launcher source
        with open(cs_path, "w", encoding="utf-8-sig") as f:
            f.write(CSHARP_SOURCE)

        # 4. Compile single-file WinExe with embedded ZIP & icon
        cmd = [
            csc_path,
            "/nologo",
            "/optimize+",
            "/target:winexe",
            f"/out:{out_exe}",
            f"/win32icon:{ico_path}",
            f"/resource:{zip_path},EbookAssets.zip",
            "/reference:System.dll",
            "/reference:System.Core.dll",
            "/reference:System.Drawing.dll",
            "/reference:System.Windows.Forms.dll",
            "/reference:System.IO.Compression.dll",
            cs_path,
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"CSC compilation failed:\nSTDOUT: {res.stdout}\nSTDERR: {res.stderr}")

    print(f"[Portable EXE] Built: {out_exe} ({os.path.getsize(out_exe) / (1024*1024):.2f} MB)")


if __name__ == "__main__":
    build_ultrahd_single_html()
    build_portable_exe()
