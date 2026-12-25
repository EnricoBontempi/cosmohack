"""Generates the missing photos with the agy CLI. Usage: python3 scripts/generate-photos.py A|B

Two people share the work: each runs their own half, so no picture is made twice.
A picture is missing while its file is still the drawing committed in BASE.
It stops by itself when the agy quota runs out; run it again after the reset.
"""
import glob, json, os, shutil, subprocess, sys, tempfile, time

BASE = "663abe5f398021efd3c95324aa8f834d6c98dba1"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(REPO, "photos-inbox")
BRAIN = os.path.expanduser("~/.gemini/antigravity-cli/brain")


def git(*args):
    return subprocess.run(["git", "-C", REPO, *args], capture_output=True, text=True).stdout.strip()


def missing(image):
    name = os.path.splitext(image["file"])[0]
    if glob.glob(os.path.join(INBOX, name + ".*")):
        return False
    return git("hash-object", image["target"]) == git("rev-parse", f"{BASE}:{image['target']}")


def priority(image):
    # What a judge sees first: cities, then Milan people, then missions, then everyone else.
    if image["kind"] == "city":
        return 0
    if image["kind"] == "person" and image["file"].startswith("milan-"):
        return 1
    return 2 if image["kind"] == "mission" else 3


def generate(image, work):
    prompt = (
        f"Call your image generation tool exactly once with the prompt below, aspect ratio {image['format']}. "
        "Wait until it returns before ending your turn. Do not draw with code. "
        f"If it fails, reply with the exact error.\n\nPROMPT: {image['prompt']}"
    )
    command = ["agy", "--mode", "accept-edits", "--print-timeout", "5m", "--output-format", "json", "-p", prompt]
    try:
        run = subprocess.run(command, cwd=work, capture_output=True, text=True, timeout=360)
    except subprocess.TimeoutExpired:
        return None, "timeout"
    try:
        conversation = json.loads(run.stdout)["conversation_id"]
    except (ValueError, KeyError):
        return None, run.stdout + run.stderr
    found = [f for f in glob.glob(f"{BRAIN}/{conversation}/**/*", recursive=True)
             if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))]
    return (max(found, key=os.path.getmtime) if found else None), run.stdout + run.stderr


def main():
    half = sys.argv[1].upper() if len(sys.argv) > 1 else ""
    if half not in ("A", "B"):
        sys.exit(__doc__)
    with open(os.path.join(REPO, "docs", "IMAGES.json"), encoding="utf-8") as file:
        images = json.load(file)["images"]
    ordered = sorted(images, key=priority)
    mine = [image for i, image in enumerate(ordered) if i % 2 == (half == "B")]
    todo = [image for image in mine if missing(image)]
    print(f"Half {half}: {len(todo)} pictures to make.", flush=True)
    os.makedirs(INBOX, exist_ok=True)
    made = failures = 0
    with tempfile.TemporaryDirectory() as work:
        for image in todo:
            name = os.path.splitext(image["file"])[0]
            found, output = generate(image, work)
            if found:
                shutil.copy(found, os.path.join(INBOX, name + os.path.splitext(found)[1]))
                made, failures = made + 1, 0
                print(f"OK {name}", flush=True)
                continue
            print(f"FAIL {name}: {output[-300:]!r}", flush=True)
            failures += 1
            if any(word in output.lower() for word in ("quota", "resource_exhausted")) or failures >= 5:
                break
            time.sleep(45)
    print(f"Made {made}, {len(todo) - made} of this half still missing.")


main()
