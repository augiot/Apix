"""Start the 5095 gateway in background, writing logs."""
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PYTHON = os.path.join(ROOT, ".venv", "bin", "python")
LOG = os.path.join(ROOT, ".tmp.gateway.log")

with open(LOG, "wb") as f:
    proc = subprocess.Popen(
        [PYTHON, "-m", "uvicorn", "app.main:app",
         "--app-dir", os.path.join(ROOT, "backend"),
         "--host", "0.0.0.0", "--port", "5095"],
        stdout=f, stderr=subprocess.STDOUT, cwd=ROOT,
        preexec_fn=os.setsid,
    )
print(f"gateway started, pid={proc.pid}")
