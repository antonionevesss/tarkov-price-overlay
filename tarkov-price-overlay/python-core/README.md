# Python Core

The Python backend for Tarkov Price Overlay (screen capture, OCR, and the tarkov.dev API).

## Install

```powershell
cd python-core
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Run

```powershell
python main.py
```

The local server listens at `http://127.0.0.1:8765`.

## Endpoints

- `GET /health` — service health check
- `POST /lookup` — capture a screen region, run OCR, and look up prices
  ```json
  { "x": 100, "y": 100, "width": 300, "height": 50 }
  ```
