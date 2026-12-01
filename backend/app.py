"""
Flask REST API for Estoria Goa Property Valuation (Logistic Regression Mode).
"""

import werkzeug
if not hasattr(werkzeug, '__version__'):
    import importlib.metadata
    try:
        werkzeug.__version__ = importlib.metadata.version('werkzeug')
    except Exception:
        werkzeug.__version__ = '3.1.8'

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import os

from backend.ml import HousePriceEngine

app = Flask(__name__)
CORS(app)

# Load data and initialize Logistic Regression Engine
CSV_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "goa_house_prices.csv")
df = pd.read_csv(CSV_PATH)
df['Rate_per_sqm'] = (df['Price_INR_Lakhs'] * 100000.0) / df['Area_sqm']
records = df.to_dict(orient='records')

ml_engine = HousePriceEngine(csv_path=CSV_PATH)


# ===================== API ROUTES =====================

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "service": "Estoria Goa Property Valuation API",
        "mode": "regression",
        "records": len(records)
    })


@app.route('/api/dataset', methods=['GET'])
def get_dataset():
    """Return dataset records with pagination and summary stats."""
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 50))
    location_filter = request.args.get('location', '').strip()
    min_bhk = request.args.get('min_bhk', type=int)

    filtered = records
    if location_filter:
        filtered = [r for r in filtered if r['Location'].lower() == location_filter.lower()]
    if min_bhk is not None:
        filtered = [r for r in filtered if r['Size_BHK'] >= min_bhk]

    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated = filtered[start_idx:end_idx]

    stats = {
        "total_properties": len(records),
        "filtered_count": len(filtered),
        "avg_price_lakhs": round(float(df['Price_INR_Lakhs'].mean()), 2),
        "median_price_lakhs": round(float(df['Price_INR_Lakhs'].median()), 2),
        "avg_rate_sqm": round(float(df['Rate_per_sqm'].mean()), 2),
        "median_rate_sqm": round(float(df['Rate_per_sqm'].median()), 2),
        "unique_locations": int(df['Location'].nunique())
    }

    return jsonify({
        "stats": stats,
        "page": page,
        "limit": limit,
        "total_pages": (len(filtered) + limit - 1) // limit,
        "data": paginated
    })


@app.route('/api/locations', methods=['GET'])
def get_locations():
    """Return all unique locations with aggregated statistics."""
    loc_stats = []
    for loc, grp in df.groupby('Location'):
        loc_stats.append({
            "location": loc,
            "count": int(len(grp)),
            "median_rate": round(float(grp['Rate_per_sqm'].median()), 2),
            "mean_rate": round(float(grp['Rate_per_sqm'].mean()), 2),
            "min_rate": round(float(grp['Rate_per_sqm'].min()), 2),
            "max_rate": round(float(grp['Rate_per_sqm'].max()), 2),
            "avg_price": round(float(grp['Price_INR_Lakhs'].mean()), 2)
        })
    loc_stats.sort(key=lambda x: x['median_rate'], reverse=True)
    return jsonify({"locations": loc_stats})


@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict House Price & Classification using Logistic Regression & Land Rate.
    """
    data = request.get_json() or {}
    location = data.get('location', 'Panjim').strip()
    area_sqm = float(data.get('area_sqm', 100.0))
    size_bhk = int(data.get('size_bhk', 2))
    bedrooms = int(data.get('bedrooms', 2))
    custom_land_rate = data.get('custom_land_rate')
    if custom_land_rate is not None:
        custom_land_rate = float(custom_land_rate)

    result = ml_engine.predict(
        location=location,
        area_sqm=area_sqm,
        size_bhk=size_bhk,
        bedrooms=bedrooms,
        custom_land_rate=custom_land_rate
    )
    return jsonify(result)


# Serve React Frontend Build
FRONTEND_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react(path):
    if path != "" and os.path.exists(os.path.join(FRONTEND_DIST, path)):
        return send_from_directory(FRONTEND_DIST, path)
    if os.path.exists(os.path.join(FRONTEND_DIST, 'index.html')):
        return send_from_directory(FRONTEND_DIST, 'index.html')
    return jsonify({
        "message": "Estoria API is running. Build frontend with 'npm run build' inside frontend/ to serve UI here."
    })


if __name__ == '__main__':
    print("Starting Estoria Goa Property Valuation (Regression Mode) on http://localhost:5000 ...")
    app.run(host='0.0.0.0', port=5000, debug=True)
