"""Start vite dev server in background."""
import os
import subprocess

ROOT = "/workspace/WEB-WEB"
LOG = "/workspace/.tmp.vite.log"

with open(LOG, "wb") as f:
    proc = subprocess.Popen(
        ["/workspace/WEB-WEB/node_modules/.bin/vite", "--host", "0.0.0.0", "--port", "5173"],
        stdout=f, stderr=subprocess.STDOUT, cwd=ROOT,
        preexec_fn=os.setsid,
    )
print(f"vite started, pid={proc.pid}")
