from pathlib import Path
from uuid import uuid4
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import Image, ImageEnhance, ImageFilter

BASE = Path(__file__).resolve().parent.parent
DATA = BASE / "data"
DATA.mkdir(exist_ok=True)

app = FastAPI(title="Photo Enhancer API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED = {"image/jpeg", "image/png", "image/webp"}

def enhance_image(src: Path, dst: Path) -> None:
    image = Image.open(src).convert("RGB")
    # Baseline local enhancement. GPU AI models can replace this function.
    w, h = image.size
    scale = 2
    image = image.resize((w * scale, h * scale), Image.Resampling.LANCZOS)
    image = image.filter(ImageFilter.UnsharpMask(radius=1.2, percent=130, threshold=3))
    image = ImageEnhance.Contrast(image).enhance(1.06)
    image = ImageEnhance.Color(image).enhance(1.03)
    image.save(dst, "JPEG", quality=95, optimize=True)

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/api/enhance")
async def enhance(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED:
        raise HTTPException(400, "Unsupported image type")

    job = uuid4().hex
    src = DATA / f"{job}_input"
    dst = DATA / f"{job}_enhanced.jpg"
    src.write_bytes(await file.read())

    try:
        enhance_image(src, dst)
    except Exception as exc:
        src.unlink(missing_ok=True)
        raise HTTPException(500, f"Enhancement failed: {exc}") from exc
    finally:
        src.unlink(missing_ok=True)

    return {"id": job, "url": f"/api/download/{job}"}

@app.get("/api/download/{job_id}")
def download(job_id: str):
    path = DATA / f"{job_id}_enhanced.jpg"
    if not path.exists():
        raise HTTPException(404, "Result not found")
    return FileResponse(path, media_type="image/jpeg", filename="enhanced.jpg")
