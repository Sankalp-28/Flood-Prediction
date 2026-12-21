from functools import lru_cache
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)


# ---------- Load the trained model ----------

MODEL_PATH = Path(__file__).parent / "flood_model.joblib"

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Model file not found: {MODEL_PATH}\n"
        "Place flood_model.joblib in the same folder as main.py."
    )

loaded = joblib.load(MODEL_PATH)

# Supports either:
# 1. A model saved directly with joblib.dump(model, ...)
# 2. A dictionary bundle, e.g. {"model": model, "features": [...]}
if isinstance(loaded, dict):
    model = loaded.get("model") or loaded.get("classifier")
    feature_names = (
        loaded.get("features")
        or loaded.get("feature_names")
        or loaded.get("feature_columns")
    )

    if model is None:
        raise ValueError(
            "The joblib dictionary does not contain a 'model' "
            "or 'classifier' entry. Check how you saved the model."
        )
else:
    model = loaded
    feature_names = None

# Use the expected training feature order.
if feature_names is None:
    feature_names = [
        "rainfall_mm",
        "humidity_pct",
        "river_level_m",
    ]

FEATURE_LABELS = {
    "rainfall_mm": "Rainfall (mm)",
    "humidity_pct": "Humidity (%)",
    "river_level_m": "River Level (m)",
}

MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]


# ---------- Dataset loading & cleaning ----------

def resolve_dataset_path() -> Path:
    candidates = [
        Path(__file__).parent / "flood_rainfall_dataset.csv",
        Path(__file__).parent.parent / "flood_rainfall_dataset.csv",
    ]
    for candidate in candidates:
        if candidate.exists():
            return candidate
    raise FileNotFoundError(
        "flood_rainfall_dataset.csv not found in backend/ or project root."
    )


@lru_cache(maxsize=1)
def load_clean_dataset() -> tuple[pd.DataFrame, int]:
    csv_path = resolve_dataset_path()
    raw_df = pd.read_csv(csv_path)
    initial_count = int(len(raw_df))

    df = raw_df.copy()
    df["date"] = pd.to_datetime(df.get("date"), errors="coerce")

    if "station_id" in df.columns:
        df["station_id"] = df["station_id"].astype(str).str.strip()
        df.loc[df["station_id"].isin(["", "nan", "None", "NaN"]), "station_id"] = np.nan

    numeric_cols = [
        "rainfall_mm",
        "humidity_pct",
        "river_level_m",
        "flood_risk_label",
    ]
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")

    required_cols = ["date", "station_id", *numeric_cols]
    df = df.dropna(subset=required_cols).copy()

    df["flood_risk_label"] = df["flood_risk_label"].astype(int)
    df["year"] = df["date"].dt.year.astype(int)
    df["month"] = df["date"].dt.month.astype(int)
    df["date_str"] = df["date"].dt.strftime("%Y-%m-%d")
    df = df.sort_values(["date", "station_id"]).reset_index(drop=True)

    missing_dropped = initial_count - int(len(df))
    return df, missing_dropped


def apply_common_filters(
    df: pd.DataFrame,
    year: Optional[int] = None,
    station_id: Optional[str] = None,
) -> pd.DataFrame:
    filtered = df
    if year is not None:
        filtered = filtered[filtered["year"] == year]
    if station_id is not None and station_id.strip() and station_id.upper() != "ALL":
        filtered = filtered[filtered["station_id"] == station_id.strip()]
    return filtered


# ---------- Create the API ----------

app = FastAPI(
    title="FloodSense Flood Risk API",
    description="Predicts a flood-risk class from weather and river measurements and serves dataset/model analytics.",
    version="1.1.0",
)

# Development setting: permits your local frontend to call the API.
# For deployment, replace "*" with your actual frontend origin.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- Define incoming data ----------

class FloodInput(BaseModel):
    rainfall_mm: float = Field(ge=0, description="Rainfall in millimetres")
    humidity_pct: float = Field(ge=0, le=100, description="Humidity percentage")
    river_level_m: float = Field(ge=0, description="River level in metres")


# ---------- Core prediction routes ----------

@app.get("/")
def home():
    return {
        "message": "FloodSense API is running",
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    return {"status": "ok", "model_loaded": True}


@app.post("/predict")
def predict_flood(data: FloodInput):
    try:
        # Build input using the same feature names/order as training.
        input_df = pd.DataFrame(
            [[
                data.rainfall_mm,
                data.humidity_pct,
                data.river_level_m,
            ]],
            columns=[
                "rainfall_mm",
                "humidity_pct",
                "river_level_m",
            ],
        )

        # Reorder columns if the saved bundle specifies a different order.
        input_df = input_df[feature_names]

        prediction = model.predict(input_df)[0]

        # Convert common numeric or string class outputs into a readable label.
        if str(prediction) == "1":
            risk_label = "High Risk"
        elif str(prediction) == "0":
            risk_label = "Low Risk"
        else:
            risk_label = str(prediction)

        result = {
            "prediction": prediction.item()
            if hasattr(prediction, "item")
            else prediction,
            "risk_label": risk_label,
        }

        # Add class probability if the trained estimator supports it.
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(input_df)[0]
            classes = list(model.classes_)

            # Probability for class 1, if class 1 exists.
            if 1 in classes:
                index_of_risk_class = classes.index(1)
                result["probability_label_1"] = round(
                    float(probabilities[index_of_risk_class]), 4
                )

        return result

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {exc}",
        )


# ---------- Analytics routes ----------

@app.get("/analytics/overview")
def analytics_overview():
    try:
        df, missing_dropped = load_clean_dataset()
        total = int(len(df))
        flood_events = int((df["flood_risk_label"] == 1).sum())
        non_flood_events = int((df["flood_risk_label"] == 0).sum())
        flood_rate_pct = round(float(flood_events / total * 100), 2) if total > 0 else 0.0

        stations = sorted(df["station_id"].unique().tolist())
        years = sorted([int(y) for y in df["year"].unique().tolist()])

        return {
            "total_observations": total,
            "flood_events": flood_events,
            "non_flood_events": non_flood_events,
            "flood_rate_pct": flood_rate_pct,
            "station_count": len(stations),
            "stations": stations,
            "years": years,
            "date_min": str(df["date_str"].min()) if total > 0 else "",
            "date_max": str(df["date_str"].max()) if total > 0 else "",
            "avg_rainfall_mm": round(float(np.mean(df["rainfall_mm"])), 2) if total > 0 else 0.0,
            "max_rainfall_mm": round(float(np.max(df["rainfall_mm"])), 2) if total > 0 else 0.0,
            "avg_humidity_pct": round(float(np.mean(df["humidity_pct"])), 2) if total > 0 else 0.0,
            "avg_river_level_m": round(float(np.mean(df["river_level_m"])), 2) if total > 0 else 0.0,
            "max_river_level_m": round(float(np.max(df["river_level_m"])), 2) if total > 0 else 0.0,
            "missing_values_dropped": missing_dropped,
        }
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analytics overview failed: {exc}")


@app.get("/analytics/monthly-rainfall")
def analytics_monthly_rainfall(
    year: Optional[int] = Query(default=None, description="Filter by calendar year"),
    station_id: Optional[str] = Query(default=None, description="Optional station_id filter"),
):
    try:
        df, _ = load_clean_dataset()
        available_years = sorted([int(y) for y in df["year"].unique().tolist()])
        filtered = apply_common_filters(df, year=year, station_id=station_id)

        grouped = (
            filtered.groupby("month", as_index=False)
            .agg(
                avg_rainfall_mm=("rainfall_mm", "mean"),
                max_rainfall_mm=("rainfall_mm", "max"),
                observation_count=("rainfall_mm", "count"),
                flood_count=("flood_risk_label", "sum"),
            )
        )
        by_month = {int(row["month"]): row for _, row in grouped.iterrows()}

        data = []
        for month_num in range(1, 13):
            row = by_month.get(month_num)
            data.append({
                "month": month_num,
                "month_label": MONTH_NAMES[month_num - 1],
                "avg_rainfall_mm": round(float(row["avg_rainfall_mm"]), 2) if row is not None else 0.0,
                "max_rainfall_mm": round(float(row["max_rainfall_mm"]), 2) if row is not None else 0.0,
                "observation_count": int(row["observation_count"]) if row is not None else 0,
                "flood_count": int(row["flood_count"]) if row is not None else 0,
            })

        return {
            "year": year,
            "station_id": station_id if station_id and station_id.upper() != "ALL" else None,
            "available_years": available_years,
            "data": data,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Monthly rainfall calculation failed: {exc}")


@app.get("/analytics/risk-distribution")
def analytics_risk_distribution(
    year: Optional[int] = Query(default=None, description="Filter by calendar year"),
    station_id: Optional[str] = Query(default=None, description="Optional station_id filter"),
):
    try:
        df, _ = load_clean_dataset()
        filtered = apply_common_filters(df, year=year, station_id=station_id)

        total = int(len(filtered))
        flood_count = int((filtered["flood_risk_label"] == 1).sum())
        non_flood_count = int((filtered["flood_risk_label"] == 0).sum())

        flood_pct = round(float(flood_count / total * 100), 2) if total > 0 else 0.0
        non_flood_pct = round(float(non_flood_count / total * 100), 2) if total > 0 else 0.0

        return {
            "year": year,
            "station_id": station_id if station_id and station_id.upper() != "ALL" else None,
            "total_observations": total,
            "flood_count": flood_count,
            "non_flood_count": non_flood_count,
            "flood_pct": flood_pct,
            "non_flood_pct": non_flood_pct,
            "distribution": [
                {
                    "label": "Flood Risk (1)",
                    "risk_label": 1,
                    "count": flood_count,
                    "percentage": flood_pct,
                },
                {
                    "label": "No Flood (0)",
                    "risk_label": 0,
                    "count": non_flood_count,
                    "percentage": non_flood_pct,
                },
            ],
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Risk distribution calculation failed: {exc}")


@app.get("/analytics/rainfall-trends")
def analytics_rainfall_trends(
    start_date: Optional[str] = Query(default=None, description="Start date YYYY-MM-DD"),
    end_date: Optional[str] = Query(default=None, description="End date YYYY-MM-DD"),
    station_id: Optional[str] = Query(default=None, description="Optional station_id filter"),
):
    try:
        df, _ = load_clean_dataset()
        min_date = str(df["date_str"].min())
        max_date = str(df["date_str"].max())

        filtered = apply_common_filters(df, station_id=station_id)

        if start_date:
            start_dt = pd.to_datetime(start_date, errors="coerce")
            if pd.isna(start_dt):
                raise HTTPException(status_code=400, detail="Invalid start_date format. Use YYYY-MM-DD.")
            filtered = filtered[filtered["date"] >= start_dt]

        if end_date:
            end_dt = pd.to_datetime(end_date, errors="coerce")
            if pd.isna(end_dt):
                raise HTTPException(status_code=400, detail="Invalid end_date format. Use YYYY-MM-DD.")
            filtered = filtered[filtered["date"] <= end_dt]

        grouped = (
            filtered.groupby("date_str", as_index=False)
            .agg(
                rainfall_mm=("rainfall_mm", "mean"),
                max_rainfall_mm=("rainfall_mm", "max"),
                river_level_m=("river_level_m", "mean"),
                flood_events=("flood_risk_label", "sum"),
                observation_count=("rainfall_mm", "count"),
            )
            .sort_values("date_str")
        )

        data = [
            {
                "date": str(row["date_str"]),
                "rainfall_mm": round(float(row["rainfall_mm"]), 2),
                "max_rainfall_mm": round(float(row["max_rainfall_mm"]), 2),
                "river_level_m": round(float(row["river_level_m"]), 2),
                "flood_events": int(row["flood_events"]),
                "observation_count": int(row["observation_count"]),
            }
            for _, row in grouped.iterrows()
        ]

        return {
            "start_date": start_date or min_date,
            "end_date": end_date or max_date,
            "min_date": min_date,
            "max_date": max_date,
            "station_id": station_id if station_id and station_id.upper() != "ALL" else None,
            "total_points": len(data),
            "data": data,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Rainfall trends calculation failed: {exc}")


@app.get("/analytics/station-rainfall")
def analytics_station_rainfall(
    station_id: Optional[str] = Query(default=None, description="Selected station_id"),
    year: Optional[int] = Query(default=None, description="Filter by calendar year"),
):
    try:
        df, _ = load_clean_dataset()
        available_stations = sorted(df["station_id"].unique().tolist())
        filtered = apply_common_filters(df, year=year)

        grouped = (
            filtered.groupby("station_id", as_index=False)
            .agg(
                avg_rainfall_mm=("rainfall_mm", "mean"),
                max_rainfall_mm=("rainfall_mm", "max"),
                total_rainfall_mm=("rainfall_mm", "sum"),
                avg_river_level_m=("river_level_m", "mean"),
                avg_humidity_pct=("humidity_pct", "mean"),
                flood_count=("flood_risk_label", "sum"),
                observation_count=("rainfall_mm", "count"),
            )
            .sort_values("station_id")
        )

        data = [
            {
                "station_id": str(row["station_id"]),
                "avg_rainfall_mm": round(float(row["avg_rainfall_mm"]), 2),
                "max_rainfall_mm": round(float(row["max_rainfall_mm"]), 2),
                "total_rainfall_mm": round(float(row["total_rainfall_mm"]), 2),
                "avg_river_level_m": round(float(row["avg_river_level_m"]), 2),
                "avg_humidity_pct": round(float(row["avg_humidity_pct"]), 2),
                "flood_count": int(row["flood_count"]),
                "observation_count": int(row["observation_count"]),
            }
            for _, row in grouped.iterrows()
        ]

        selected_clean = station_id.strip() if station_id and station_id.upper() != "ALL" else None
        selected_detail = next((item for item in data if item["station_id"] == selected_clean), None)

        return {
            "year": year,
            "selected_station": selected_clean,
            "available_stations": available_stations,
            "data": data,
            "selected_detail": selected_detail,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Station rainfall calculation failed: {exc}")


@app.get("/analytics/feature-importance")
def analytics_feature_importance():
    try:
        model_type = type(model).__name__
        n_estimators = getattr(model, "n_estimators", None)

        if not hasattr(model, "feature_importances_"):
            return {
                "available": False,
                "model_type": model_type,
                "n_estimators": n_estimators,
                "reason": f"Loaded model ({model_type}) does not expose feature_importances_.",
                "data": [],
            }

        importances = [float(val) for val in model.feature_importances_]
        items = []
        for feat, imp in zip(feature_names, importances):
            items.append({
                "feature": feat,
                "label": FEATURE_LABELS.get(feat, feat),
                "importance": round(imp, 6),
                "importance_pct": round(imp * 100, 2),
            })

        items.sort(key=lambda x: x["importance"], reverse=True)

        return {
            "available": True,
            "model_type": model_type,
            "n_estimators": int(n_estimators) if n_estimators is not None else None,
            "reason": None,
            "data": items,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Feature importance extraction failed: {exc}")


@app.get("/analytics/model-performance")
def analytics_model_performance():
    try:
        df, _ = load_clean_dataset()
        if len(df) == 0:
            return {
                "available": False,
                "evaluation_scope": "Unavailable",
                "sample_count": 0,
                "model_type": type(model).__name__,
                "reason": "No valid rows available in flood_rainfall_dataset.csv for evaluation.",
            }

        x_eval = df[feature_names]
        y_true = df["flood_risk_label"].astype(int).to_numpy()
        y_pred_raw = model.predict(x_eval)
        y_pred = np.asarray([int(v) for v in y_pred_raw])

        acc = float(accuracy_score(y_true, y_pred))
        prec = float(precision_score(y_true, y_pred, zero_division=0))
        rec = float(recall_score(y_true, y_pred, zero_division=0))
        f1 = float(f1_score(y_true, y_pred, zero_division=0))
        cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
        tn, fp, fn, tp = (int(cm[0, 0]), int(cm[0, 1]), int(cm[1, 0]), int(cm[1, 1]))

        return {
            "available": True,
            "evaluation_scope": "Full Dataset Evaluation (flood_rainfall_dataset.csv)",
            "sample_count": int(len(df)),
            "model_type": type(model).__name__,
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "confusion_matrix": {
                "true_negative": tn,
                "false_positive": fp,
                "false_negative": fn,
                "true_positive": tp,
            },
            "note": (
                "Metrics are computed directly by evaluating the loaded flood_model.joblib "
                "against all valid observations in flood_rainfall_dataset.csv (no separate "
                "held-out test split file is stored in the project)."
            ),
            "reason": None,
        }
    except Exception as exc:
        return {
            "available": False,
            "evaluation_scope": "Unavailable",
            "sample_count": 0,
            "model_type": type(model).__name__,
            "reason": f"Model evaluation could not be completed: {exc}",
        }
