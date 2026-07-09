"""Start the 6000 mock downstream in background."""
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PYTHON = os.path.join(ROOT, ".venv", "bin", "python")
LOG = os.path.join(ROOT, ".tmp.mock_downstream.log")

with open(LOG, "wb") as f:
    proc = subprocess.Popen(
        [PYTHON, "-m", "tmp.mock_downstream"],
        stdout=f, stderr=subprocess.STDOUT, cwd=ROOT,
        preexec_fn=os.setsid,
    )
print(f"mock downstream started, pid={proc.pid}")
