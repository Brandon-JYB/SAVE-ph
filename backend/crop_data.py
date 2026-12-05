"""Loads the crop history that the predictor learns from and serves.

Where the data comes from is chosen with CROPS_SOURCE in backend/.env

  auto      (default) Supabase table crop_records. If Supabase can't be used,
            fall back to data/crops.csv and print a warning.
  supabase  Supabase only. Stops with an error if it can't be used (best for a deployed server).
  csv       data/crops.csv only.
"""
import os
from pathlib import Path

import pandas as pd

from db import get_db

CSV_PATH = Path(__file__).parent / "data" / "crops.csv"
TABLE = "crop_records"
COLUMNS = [
    "crop", "region", "year", "quarter",
    "avg_price_php_kg", "rainfall_mm", "yield_kg_ha", "income_php_ha",
]
PAGE_SIZE = 1000


def fetch_all(db, page_size: int = PAGE_SIZE) -> list:
    """Read every row of crop_records, one page at a time."""
    rows, start = [], 0
    while True:
        page = (
            db.table(TABLE).select(",".join(COLUMNS))
            .order("id").range(start, start + page_size - 1).execute().data
        )
        rows.extend(page)
        if len(page) < page_size:
            return rows
        start += page_size


def _tidy(df: pd.DataFrame) -> pd.DataFrame:
    missing = [c for c in COLUMNS if c not in df.columns]
    if missing:
        raise ValueError(f"crop data is missing column(s): {', '.join(missing)}")
    # Same row order whichever source is used, so training gives the same result
    return df[COLUMNS].sort_values(["crop", "region", "year", "quarter"]).reset_index(drop=True)


def _from_supabase() -> pd.DataFrame:
    return _tidy(pd.DataFrame(fetch_all(get_db()), columns=COLUMNS))


def load_crops() -> pd.DataFrame:
    source = os.getenv("CROPS_SOURCE", "auto").strip().lower()
    if source not in ("auto", "supabase", "csv"):
        raise RuntimeError("CROPS_SOURCE must be auto, supabase or csv.")

    if source in ("auto", "supabase"):
        try:
            df = _from_supabase()
            if len(df):
                print(f"[crops] Loaded {len(df)} rows from Supabase ({TABLE})")
                return df
            reason = f"the {TABLE} table is empty. Run: python import_crops_to_supabase.py"
        except Exception as exc:  # includes "Supabase is not configured"
            reason = getattr(exc, "detail", None) or getattr(exc, "message", None) or str(exc)
        if source == "supabase":
            raise RuntimeError(f"Could not load crop data from Supabase: {reason}")
        print(f"[crops] WARNING: not using Supabase ({reason}). Using {CSV_PATH.name} instead.")

    df = _tidy(pd.read_csv(CSV_PATH))
    print(f"[crops] Loaded {len(df)} rows from data/{CSV_PATH.name}")
    return df