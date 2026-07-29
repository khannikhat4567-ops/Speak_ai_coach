"""Launch SpeakAI from the repository root.

This wrapper lets Windows users run ``python app.py`` without first changing
into the nested SpeakAI directory.
"""
import os
import sys
from pathlib import Path
import runpy


if __name__ == "__main__":
    # Change into the SpeakAI directory so that relative imports
    # (e.g. ``from config import Config``) resolve correctly.
    speakai_dir = Path(__file__).resolve().parent / "SpeakAI"
    os.chdir(speakai_dir)
    sys.path.insert(0, str(speakai_dir))
    runpy.run_path(speakai_dir / "app.py", run_name="__main__")
