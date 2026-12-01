"""
House Price Prediction Engine (Logistic Regression Mode).
Combines:
1. Logistic Regression (Probabilities across Price Tiers + High-Value Investment Sigmoid)
2. Continuous Price Estimation calibrated to Land Rate & Area
"""

import numpy as np
import pandas as pd
from .logistic_regression import train_models, MultiClassLogisticRegression


class HousePriceEngine:
    def __init__(self, csv_path="data/goa_house_prices.csv"):
        self.csv_path = csv_path
        self.df = pd.read_csv(csv_path)
        self.df['Rate_per_sqm'] = (self.df['Price_INR_Lakhs'] * 100000.0) / self.df['Area_sqm']

        # Train Logistic Regression models
        self.binary_model, self.multi_model, self.metrics, self.location_rates = train_models(self.df)

    def get_location_default_rate(self, location: str) -> float:
        return float(self.location_rates.get(location, 90000.0))

    def predict(self, location: str, area_sqm: float, size_bhk: int, bedrooms: int, custom_land_rate: float = None):
        """
        Property valuation using Logistic Regression & Land Rate calibration:
        Returns continuous price estimate, Logistic Regression classification,
        and Sigmoid curve metrics.
        """
        land_rate = float(custom_land_rate) if custom_land_rate is not None and custom_land_rate > 0 else self.get_location_default_rate(location)

        # Feature vector for Logistic Regression: [Area_sqm, Size_BHK, Bedrooms, Rate_per_sqm]
        features = np.array([[area_sqm, size_bhk, bedrooms, land_rate]])

        # 1. Multi-class Logistic Regression (Tiers)
        multi_probs = self.multi_model.predict_proba(features)[0]
        predicted_tier_idx = int(np.argmax(multi_probs))

        tier_details = []
        for idx, (tier_name, prob) in enumerate(zip(MultiClassLogisticRegression.TIER_NAMES, multi_probs)):
            tier_details.append({
                "tier_index": idx,
                "tier_name": tier_name,
                "probability": round(float(prob) * 100, 2),
                "is_predicted": (idx == predicted_tier_idx)
            })

        # 2. Binary Logistic Regression (High-Value Investment >= 100L)
        binary_probs = self.binary_model.predict_proba(features)[0]
        prob_high_val = float(binary_probs[1])

        # Compute z score for Sigmoid curve plotting
        scaled_feat = self.binary_model.scaler.transform(features)
        z = float(np.dot(scaled_feat, self.binary_model.weights) + self.binary_model.bias)

        # 3. Continuous Price Calculation based on Land Rate and Area
        base_land_value_lakhs = (area_sqm * land_rate) / 100000.0
        estimated_price_lakhs = round(base_land_value_lakhs, 2)
        min_price = round(estimated_price_lakhs * 0.94, 2)
        max_price = round(estimated_price_lakhs * 1.06, 2)

        total_inr = int(estimated_price_lakhs * 100000)
        if estimated_price_lakhs >= 100.0:
            formatted_inr = f"₹{estimated_price_lakhs / 100:.2f} Cr"
        else:
            formatted_inr = f"₹{estimated_price_lakhs:.2f} Lakhs"

        return {
            "inputs": {
                "location": location,
                "area_sqm": area_sqm,
                "size_bhk": size_bhk,
                "bedrooms": bedrooms,
                "land_rate_per_sqm": land_rate,
                "is_custom_rate": (custom_land_rate is not None and custom_land_rate > 0)
            },
            "price_prediction": {
                "estimated_price_lakhs": estimated_price_lakhs,
                "formatted_inr": formatted_inr,
                "total_inr": total_inr,
                "price_range_lakhs": [min_price, max_price],
                "base_land_component_lakhs": round(base_land_value_lakhs, 2)
            },
            "logistic_regression": {
                "binary": {
                    "is_high_value": prob_high_val >= 0.5,
                    "probability_high_value": round(prob_high_val * 100, 2),
                    "probability_affordable": round((1.0 - prob_high_val) * 100, 2),
                    "logit_z": round(z, 3),
                    "threshold": 0.5,
                    "classification": "Luxury / High-Value Investment (≥ ₹1 Cr)" if prob_high_val >= 0.5 else "Affordable / Standard Housing (< ₹1 Cr)"
                },
                "multiclass": {
                    "predicted_tier": MultiClassLogisticRegression.TIER_NAMES[predicted_tier_idx],
                    "predicted_tier_index": predicted_tier_idx,
                    "confidence": round(float(multi_probs[predicted_tier_idx]) * 100, 2),
                    "tiers": tier_details
                }
            }
        }
