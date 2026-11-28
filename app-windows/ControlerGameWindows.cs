/*
 * ============================================================================
 * ControlerGameWindows.exe — Aplicativo Nativo Autônomo para Windows (C#)
 * Desenvolvedor: Leonardo Marcelino e Inteligência artificial
 * Data do começo do desenvolvimento: 27/11/2026
 *
 * ZERO DEPENDÊNCIAS EXTERNAS (Não precisa de Node.js, nem Python!)
 * Compila usando o compilador nativo já embutido no Windows 10/11 (csc.exe).
 *
 * LICENÇA: Uso estritamente gratuito e não comercial. PROIBIDA A VENDA.
 * Download oficial exclusivo:
 *  - https://github.com/lleonardo553/ControlerGameWindows
 *  - https://lleonardo553.netlify.app/
 * ============================================================================
 */

using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace ControlerGameWindowsApp
{
    // Integração nativa com a DLL oficial de controles e vibração do Windows (XInput)
    internal static class NativeGamepad
    {
        [StructLayout(LayoutKind.Sequential)]
        public struct XINPUT_VIBRATION
        {
            public ushort wLeftMotorSpeed;
            public ushort wRightMotorSpeed;
        }

        [DllImport("xinput1_4.dll", EntryPoint = "XInputSetState")]
        private static extern uint XInputSetState14(uint dwUserIndex, ref XINPUT_VIBRATION pVibration);

        [DllImport("xinput9_1_0.dll", EntryPoint = "XInputSetState")]
        private static extern uint XInputSetState910(uint dwUserIndex, ref XINPUT_VIBRATION pVibration);

        public static void SetVibration(int leftPercent, int rightPercent)
        {
            ushort left = (ushort)Math.Max(0, Math.Min(65535, (leftPercent * 65535) / 100));
            ushort right = (ushort)Math.Max(0, Math.Min(65535, (rightPercent * 65535) / 100));

            XINPUT_VIBRATION vib = new XINPUT_VIBRATION
            {
                wLeftMotorSpeed = left,
                wRightMotorSpeed = right
            };

            for (uint i = 0; i < 4; i++)
            {
                try
                {
                    XInputSetState14(i, ref vib);
                }
                catch
                {
                    try { XInputSetState910(i, ref vib); } catch { }
                }
            }
        }
    }

    // Micro-servidor local embutido dentro do próprio ControlerGameWindows.exe
    internal sealed class EmbeddedAppHost : IDisposable
    {
        private readonly TcpListener _listener;
        private readonly string _rootDir;
        private readonly string _srcDir;
        private Thread _serverThread;
        private volatile bool _running;
        public int Port { get; private set; }

        public EmbeddedAppHost(string rootDir)
        {
            _rootDir = rootDir;
            _srcDir = Path.Combine(rootDir, "src");
            _listener = new TcpListener(IPAddress.Loopback, 0);
        }

        public void Start()
        {
            _listener.Start();
            Port = ((IPEndPoint)_listener.LocalEndpoint).Port;
            _running = true;
            _serverThread = new Thread(ListenLoop) { IsBackground = true };
            _serverThread.Start();
        }

        private void ListenLoop()
        {
            while (_running)
            {
                try
                {
                    TcpClient client = _listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private void HandleClient(TcpClient client)
        {
            using (client)
            using (NetworkStream stream = client.GetStream())
            {
                stream.ReadTimeout = 5000;
                byte[] buffer = new byte[65536];
                int bytesRead;
                try
                {
                    bytesRead = stream.Read(buffer, 0, buffer.Length);
                }
                catch
                {
                    return;
                }
                if (bytesRead <= 0) return;

                string rawReq = Encoding.UTF8.GetString(buffer, 0, bytesRead);
                string[] lines = rawReq.Split(new[] { "\r\n" }, StringSplitOptions.None);
                if (lines.Length == 0) return;

                string[] firstLine = lines[0].Split(' ');
                if (firstLine.Length < 2) return;

                string method = firstLine[0].ToUpperInvariant();
                string urlPath = Uri.UnescapeDataString(firstLine[1].Split('?')[0]);

                int bodyIdx = rawReq.IndexOf("\r\n\r\n", StringComparison.Ordinal);
                string body = bodyIdx >= 0 ? rawReq.Substring(bodyIdx + 4) : "";

                if (urlPath == "/api/profiles" && method == "GET")
                {
                    string localFile = Path.Combine(_rootDir, "user_profiles.local.json");
                    string defaultFile = Path.Combine(_srcDir, "data", "default-profiles.json");
                    string target = File.Exists(localFile) ? localFile : defaultFile;
                    string json = File.Exists(target) ? File.ReadAllText(target, Encoding.UTF8) : "{\"activeProfileId\":\"padrao-xbox\",\"profiles\":[]}";
                    SendResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes(json));
                    return;
                }

                if (urlPath == "/api/profiles" && method == "POST")
                {
                    try
                    {
                        string localFile = Path.Combine(_rootDir, "user_profiles.local.json");
                        File.WriteAllText(localFile, body, Encoding.UTF8);
                        SendResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":true}"));
                    }
                    catch
                    {
                        SendResponse(stream, "500 Internal Server Error", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false}"));
                    }
                    return;
                }

                if (urlPath == "/api/license" && method == "GET")
                {
                    string licFile = Path.Combine(_rootDir, "LICENSE");
                    string licText = File.Exists(licFile) ? File.ReadAllText(licFile, Encoding.UTF8) : "";
                    string escaped = licText.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", "").Replace("\n", "\\n");
                    SendResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"license\":\"" + escaped + "\"}"));
                    return;
                }

                if (urlPath == "/api/rumble" && method == "POST")
                {
                    int left = ExtractJsonInt(body, "left");
                    int right = ExtractJsonInt(body, "right");
                    int duration = ExtractJsonInt(body, "durationMs");
                    NativeGamepad.SetVibration(left, right);
                    if (duration > 0)
                    {
                        ThreadPool.QueueUserWorkItem(_ =>
                        {
                            Thread.Sleep(Math.Min(duration, 5000));
                            NativeGamepad.SetVibration(0, 0);
                        });
                    }
                    SendResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":true}"));
                    return;
                }

                // Servir arquivos da interface gráfica em Português (src/)
                string rel = urlPath == "/" ? "index.html" : urlPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                string fullPath = Path.GetFullPath(Path.Combine(_srcDir, rel));

                if (!fullPath.StartsWith(Path.GetFullPath(_srcDir), StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath))
                {
                    SendResponse(stream, "404 Not Found", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("Arquivo nao encontrado"));
                    return;
                }

                string ext = Path.GetExtension(fullPath).ToLowerInvariant();
                string mime = "application/octet-stream";
                if (ext == ".html") mime = "text/html; charset=utf-8";
                else if (ext == ".css") mime = "text/css; charset=utf-8";
                else if (ext == ".js") mime = "application/javascript; charset=utf-8";
                else if (ext == ".json") mime = "application/json; charset=utf-8";
                else if (ext == ".svg") mime = "image/svg+xml";

                SendResponse(stream, "200 OK", mime, File.ReadAllBytes(fullPath));
            }
        }

        private static int ExtractJsonInt(string json, string key)
        {
            string token = "\"" + key + "\":";
            int idx = json.IndexOf(token, StringComparison.OrdinalIgnoreCase);
            if (idx < 0) return 0;
            idx += token.Length;
            while (idx < json.Length && char.IsWhiteSpace(json[idx])) idx++;
            int end = idx;
            while (end < json.Length && (char.IsDigit(json[end]) || json[end] == '.')) end++;
            double val;
            if (double.TryParse(json.Substring(idx, end - idx), System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out val))
                return (int)Math.Round(val);
            return 0;
        }

        private static void SendResponse(NetworkStream stream, string status, string contentType, byte[] payload)
        {
            string header =
                "HTTP/1.1 " + status + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Content-Length: " + payload.Length + "\r\n" +
                "Cache-Control: no-store\r\n" +
                "Connection: close\r\n\r\n";
            byte[] headerBytes = Encoding.UTF8.GetBytes(header);
            stream.Write(headerBytes, 0, headerBytes.Length);
            stream.Write(payload, 0, payload.Length);
        }

        public void Dispose()
        {
            _running = false;
            try { _listener.Stop(); } catch { }
            NativeGamepad.SetVibration(0, 0);
        }
    }

    // Janela Nativa do Windows com Bandeja do Sistema (System Tray)
    internal sealed class MainForm : Form
    {
        private readonly EmbeddedAppHost _host;
        private readonly NotifyIcon _trayIcon;
        private readonly string _appUrl;

        public MainForm(EmbeddedAppHost host)
        {
            _host = host;
            _appUrl = "http://127.0.0.1:" + _host.Port + "/";

            Text = "ControlerGameWindows v1.0.0 — Adaptador de Controle para Windows";
            Size = new Size(680, 440);
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.FromArgb(15, 23, 42);
            ForeColor = Color.White;
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;

            Label title = new Label
            {
                Text = "🎮 ControlerGameWindows",
                Font = new Font("Segoe UI", 20, FontStyle.Bold),
                ForeColor = Color.FromArgb(96, 165, 250),
                AutoSize = true,
                Location = new Point(28, 24)
            };

            Label sub = new Label
            {
                Text = "Adaptador de Controle em Português (PS4, PS5, Switch, Gamepad ➔ Xbox 360)\n" +
                       "Desenvolvedor: Leonardo Marcelino e Inteligência artificial • Início: 27/11/2026",
                Font = new Font("Segoe UI", 9.5f, FontStyle.Regular),
                ForeColor = Color.FromArgb(203, 213, 225),
                AutoSize = true,
                Location = new Point(30, 68)
            };

            Label statusBox = new Label
            {
                Text = "✅ Serviço ControlerGameWindows ativo no Windows (Sem precisar de Node.js!)\n" +
                       "• Fácil Configuração, Anti-Drift, Botões, Analógicos e Vibração prontos.",
                Font = new Font("Segoe UI", 10f, FontStyle.Bold),
                ForeColor = Color.FromArgb(110, 231, 183),
                BackColor = Color.FromArgb(22, 31, 51),
                Padding = new Padding(14),
                Size = new Size(605, 72),
                Location = new Point(30, 125)
            };

            Button btnOpenPanel = new Button
            {
                Text = "⚡ Abrir Painel de Configuração e Testes",
                Font = new Font("Segoe UI", 11f, FontStyle.Bold),
                BackColor = Color.FromArgb(37, 99, 235),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Size = new Size(340, 48),
                Location = new Point(30, 218),
                Cursor = Cursors.Hand
            };
            btnOpenPanel.FlatAppearance.BorderSize = 0;
            btnOpenPanel.Click += (s, e) => OpenInterfaceWindow();

            Button btnTestRumble = new Button
            {
                Text = "📳 Testar Vibração Rápida",
                Font = new Font("Segoe UI", 10f, FontStyle.Bold),
                BackColor = Color.FromArgb(124, 58, 237),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Size = new Size(250, 48),
                Location = new Point(385, 218),
                Cursor = Cursors.Hand
            };
            btnTestRumble.FlatAppearance.BorderSize = 0;
            btnTestRumble.Click += (s, e) =>
            {
                NativeGamepad.SetVibration(85, 85);
                ThreadPool.QueueUserWorkItem(_ =>
                {
                    Thread.Sleep(700);
                    NativeGamepad.SetVibration(0, 0);
                });
            };

            Label licenseNotice = new Label
            {
                Text = "100% GRATUITO • PROIBIDA A VENDA DESTE PROJETO.\n" +
                       "Fontes oficiais exclusivas:\n" +
                       "• https://github.com/lleonardo553/ControlerGameWindows\n" +
                       "• https://lleonardo553.netlify.app/",
                Font = new Font("Segoe UI", 8.5f, FontStyle.Regular),
                ForeColor = Color.FromArgb(148, 163, 184),
                Size = new Size(605, 78),
                Location = new Point(30, 288)
            };

            Controls.Add(title);
            Controls.Add(sub);
            Controls.Add(statusBox);
            Controls.Add(btnOpenPanel);
            Controls.Add(btnTestRumble);
            Controls.Add(licenseNotice);

            // Ícone na bandeja do Windows (perto do relógio)
            ContextMenu trayMenu = new ContextMenu();
            trayMenu.MenuItems.Add("Abrir Painel ControlerGameWindows", (s, e) => OpenInterfaceWindow());
            trayMenu.MenuItems.Add("Mostrar Janela Principal", (s, e) => { Show(); WindowState = FormWindowState.Normal; Activate(); });
            trayMenu.MenuItems.Add("-");
            trayMenu.MenuItems.Add("Sair", (s, e) => Close());

            _trayIcon = new NotifyIcon
            {
                Icon = SystemIcons.Application,
                Text = "ControlerGameWindows — Ativo",
                ContextMenu = trayMenu,
                Visible = true
            };
            _trayIcon.DoubleClick += (s, e) => OpenInterfaceWindow();

            Shown += (s, e) => OpenInterfaceWindow();
        }

        private void OpenInterfaceWindow()
        {
            // Tenta abrir em modo Janela de Aplicativo Nativo do Windows (Microsoft Edge App Mode - já incluso no Windows 10/11)
            string[] edgePaths = new[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft\\Edge\\Application\\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft\\Edge\\Application\\msedge.exe")
            };

            foreach (string edge in edgePaths)
            {
                if (File.Exists(edge))
                {
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = edge,
                        Arguments = "--app=\"" + _appUrl + "\" --window-size=1280,820",
                        UseShellExecute = true
                    });
                    return;
                }
            }

            // Fallback caso o Edge não esteja no caminho padrão
            Process.Start(new ProcessStartInfo { FileName = _appUrl, UseShellExecute = true });
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            _trayIcon.Visible = false;
            _trayIcon.Dispose();
            _host.Dispose();
            base.OnFormClosing(e);
        }
    }

    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            if (!Directory.Exists(Path.Combine(baseDir, "src")))
            {
                string parent = Directory.GetParent(baseDir)?.FullName;
                if (parent != null && Directory.Exists(Path.Combine(parent, "src")))
                    baseDir = parent;
            }

            using (EmbeddedAppHost host = new EmbeddedAppHost(baseDir))
            {
                host.Start();
                Application.Run(new MainForm(host));
            }
        }
    }
}
