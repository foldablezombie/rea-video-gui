"""Bootstrap the local modules when running Python with -I."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import local
import projects
import runtime

if __name__ == '__main__':
    runtime.run(local.server, projects)
