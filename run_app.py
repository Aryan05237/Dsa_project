"""
Launcher for Estoria Goa Property Valuation Mobile App.
- Starts the Flask Python backend (Logistic Regression Mode)
- Prints a scannable QR code for opening the mobile app on your phone over Wi-Fi
- Opens a mobile-sized standalone window on desktop
"""

import os
import socket
import subprocess
import time
import threading
import webbrowser


def get_lan_ip():
    """Detect the machine's local Wi-Fi/LAN IPv4 address for mobile QR scanning."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def print_mobile_qr(url):
    """Print an ASCII QR code in the terminal so any phone camera can scan it."""
    try:
        import qrcode
        qr = qrcode.QRCode(border=1)
        qr.add_data(url)
        qr.make(fit=True)
        print("\n[SCAN WITH PHONE CAMERA TO OPEN MOBILE APP]")
        qr.print_ascii(invert=True)
        print(f"Mobile URL: {url}\n")
    except Exception as e:
        print(f"\n[!] Open this URL on your phone (same Wi-Fi): {url} ({e})\n")


def find_app_browser():
    """Find installed browser capable of launching in standalone --app mode."""
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
        r"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return None


def main():
    print("=" * 65)
    print("  ESTORIA • Goa Property Valuation Mobile App (Regression Mode)")
    print("=" * 65)

    root_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(root_dir)

    dist_path = os.path.join(root_dir, "frontend", "dist", "index.html")
    if not os.path.exists(dist_path):
        print("\n[!] Building React frontend bundle...")
        frontend_dir = os.path.join(root_dir, "frontend")
        subprocess.run(["npm", "run", "build"], cwd=frontend_dir, shell=True, check=True)
        print("[✓] Build complete.")

    lan_ip = get_lan_ip()
    local_url = "http://localhost:5000"
    mobile_url = f"http://{lan_ip}:5000"
    browser_exe = find_app_browser()

    print_mobile_qr(mobile_url)

    def launch_window():
        time.sleep(1.2)
        if browser_exe:
            print(f"[✓] Launching Mobile App window via {os.path.basename(browser_exe)}...")
            subprocess.Popen([browser_exe, f"--app={local_url}", "--window-size=430,880"])
        else:
            print("[✓] Opening in default browser...")
            webbrowser.open(local_url)

    threading.Thread(target=launch_window, daemon=True).start()

    print(f"[✓] Backend Active on {local_url} and {mobile_url}")
    print("    - Make sure your phone is on the same Wi-Fi network.")
    print("    - Android Gradle project is in: frontend/android/")
    print("    - Press Ctrl+C to stop.\n")

    from backend.app import app
    app.run(host='0.0.0.0', port=5000, debug=False)


if __name__ == '__main__':
    main()
