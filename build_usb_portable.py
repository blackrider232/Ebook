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
using System.Drawing;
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
[assembly: AssemblyVersion("1.0.2026.1210")]

namespace HaNoiEbookPortable
{
    static class Program
    {
        private static readonly Dictionary<string, byte[]> Assets = new Dictionary<string, byte[]>(StringComparer.OrdinalIgnoreCase);
        private static volatile bool Running = true;
        private static TcpListener Listener;

        [STAThread]
        static int Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            try
            {
                LoadEmbeddedAssets();
            }
            catch (Exception ex)
            {
                if (args != null && args.Length > 0 && args[0] == "--self-test")
                {
                    Console.Error.WriteLine("LOAD_FAIL: " + ex.Message);
                    return 2;
                }
                MessageBox.Show("Không thể nạp dữ liệu Ebook: " + ex.Message, "E-Brochure Hà Nội 2026", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }

            Listener = new TcpListener(IPAddress.Loopback, 0);
            Listener.Start();
            int port = ((IPEndPoint)Listener.LocalEndpoint).Port;

            Thread serverThread = new Thread(ServerLoop);
            serverThread.IsBackground = true;
            serverThread.Start();

            string url = "http://127.0.0.1:" + port + "/";
            string chromiumExe = FindChromiumBrowser();

            if (args != null && args.Length > 0 && args[0] == "--self-test")
            {
                try
                {
                    using (WebClient wc = new WebClient())
                    {
                        byte[] html = wc.DownloadData(url);
                        byte[] js = wc.DownloadData(url + "flipbook.js?v=test");
                        byte[] p1 = wc.DownloadData(url + "pages/vi/p01.webp?v=test");
                        byte[] p48 = wc.DownloadData(url + "pages/en/p48.webp?v=test");
                        if (html.Length < 1000 || js.Length < 1000 || p1.Length < 1000 || p48.Length < 1000)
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

            if (!string.IsNullOrEmpty(chromiumExe))
            {
                string tempProfile = Path.Combine(Path.GetTempPath(), "SCE_Ebook_2026_" + Guid.NewGuid().ToString("N").Substring(0, 8));
                try
                {
                    Directory.CreateDirectory(tempProfile);
                    ProcessStartInfo psi = new ProcessStartInfo
                    {
                        FileName = chromiumExe,
                        Arguments = string.Format(
                            "--app=\"{0}\" --user-data-dir=\"{1}\" --no-first-run --no-default-browser-check --disable-background-mode --disable-extensions --disable-sync --disable-features=Translate,EdgeSidebar --window-size=1440,900 --start-maximized",
                            url, tempProfile),
                        UseShellExecute = false
                    };
                    using (Process proc = Process.Start(psi))
                    {
                        if (proc != null)
                        {
                            proc.WaitForExit();
                        }
                    }
                }
                finally
                {
                    Running = false;
                    try { Listener.Stop(); } catch { }
                    Thread.Sleep(150);
                    try { if (Directory.Exists(tempProfile)) Directory.Delete(tempProfile, true); } catch { }
                }
            }
            else
            {
                // Fallback if neither Edge nor Chrome is installed at standard paths
                Process.Start(url);
                using (Form helper = BuildFallbackForm(url))
                {
                    Application.Run(helper);
                }
                Running = false;
                try { Listener.Stop(); } catch { }
            }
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
                            Assets[key] = ms.ToArray();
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
                client.SendTimeout = 10000;
                try
                {
                    StreamReader reader = new StreamReader(ns, Encoding.ASCII, false, 1024, true);
                    string requestLine = reader.ReadLine();
                    if (string.IsNullOrEmpty(requestLine)) return;

                    // Drain headers
                    string line;
                    while (!string.IsNullOrEmpty(line = reader.ReadLine())) { }

                    string[] parts = requestLine.Split(' ');
                    if (parts.Length < 2) return;

                    string rawPath = parts[1];
                    int qIdx = rawPath.IndexOf('?');
                    if (qIdx >= 0) rawPath = rawPath.Substring(0, qIdx);
                    rawPath = Uri.UnescapeDataString(rawPath).TrimStart('/');
                    if (string.IsNullOrEmpty(rawPath)) rawPath = "index.html";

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

        private static void WriteHeader(Stream s, string status, string contentType, int contentLength)
        {
            string hdr =
                "HTTP/1.1 " + status + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Content-Length: " + contentLength + "\r\n" +
                "Cache-Control: public, max-age=3600\r\n" +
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

        private static Form BuildFallbackForm(string url)
        {
            Form f = new Form
            {
                Text = "E-Brochure Hà Nội 2026 (Portable)",
                Size = new Size(420, 165),
                StartPosition = FormStartPosition.CenterScreen,
                FormBorderStyle = FormBorderStyle.FixedDialog,
                MaximizeBox = false
            };
            Label lbl = new Label
            {
                Text = "E-Brochure Hà Nội 2026 đang mở trên trình duyệt mặc định.\r\nGiữ cửa sổ nhỏ này mở trong khi đọc sách và bấm Đóng khi kết thúc.",
                Dock = DockStyle.Top,
                Height = 72,
                Padding = new Padding(14, 14, 14, 4)
            };
            Button btnOpen = new Button { Text = "Mở lại trang Ebook", Width = 150, Height = 32, Left = 48, Top = 82 };
            btnOpen.Click += (s, e) => Process.Start(url);
            Button btnClose = new Button { Text = "Đóng ứng dụng", Width = 140, Height = 32, Left = 212, Top = 82 };
            btnClose.Click += (s, e) => f.Close();
            f.Controls.AddRange(new Control[] { lbl, btnOpen, btnClose });
            return f;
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
