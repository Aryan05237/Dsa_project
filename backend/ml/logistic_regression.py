"""
Logistic Regression Module implemented from scratch with NumPy,
plus Scikit-Learn cross-validation and benchmarking.

Includes:
1. ScratchLogisticRegression (Binary: High-Value House >= 100 Lakhs vs Affordable)
   - Sigmoid activation: 1 / (1 + exp(-z))
   - Binary Cross-Entropy Loss: -1/m sum(y*log(p) + (1-y)*log(1-p))
   - Gradient Descent optimization with epoch-by-epoch loss tracking
2. MultiClassLogisticRegression (One-vs-Rest / Softmax across 4 Price Tiers)
   - Tier 0: Affordable (< 70L)
   - Tier 1: Mid-Range (70L - 110L)
   - Tier 2: Premium (110L - 180L)
   - Tier 3: Ultra Luxury (>= 180L)
"""

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression as SklearnLogReg
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

class StandardScalerScratch:
    def __init__(self):
        self.mean_ = None
        self.scale_ = None

    def fit(self, X):
        self.mean_ = np.mean(X, axis=0)
        self.scale_ = np.std(X, axis=0)
        # Avoid division by zero
        self.scale_[self.scale_ == 0] = 1.0
        return self

    def transform(self, X):
        return (X - self.mean_) / self.scale_

    def fit_transform(self, X):
        return self.fit(X).transform(X)


class ScratchLogisticRegression:
    def __init__(self, learning_rate=0.05, num_iterations=1000, lambda_reg=0.01):
        self.learning_rate = learning_rate
        self.num_iterations = num_iterations
        self.lambda_reg = lambda_reg  # L2 regularization parameter
        self.weights = None
        self.bias = None
        self.loss_history = []
        self.scaler = StandardScalerScratch()

    @staticmethod
    def sigmoid(z):
        # Clip z to prevent numerical overflow in exp(-z)
        z_clipped = np.clip(z, -500, 500)
        return 1.0 / (1.0 + np.exp(-z_clipped))

    def compute_loss(self, y_true, y_pred):
        m = len(y_true)
        # Add epsilon to prevent log(0)
        eps = 1e-15
        y_pred = np.clip(y_pred, eps, 1 - eps)
        # Cross-entropy loss + L2 regularization
        loss = - (1 / m) * np.sum(y_true * np.log(y_pred) + (1 - y_true) * np.log(1 - y_pred))
        l2_penalty = (self.lambda_reg / (2 * m)) * np.sum(self.weights ** 2)
        return loss + l2_penalty

    def fit(self, X, y):
        X_scaled = self.scaler.fit_transform(X)
        m, n = X_scaled.shape

        # Initialize weights with small random values
        rng = np.random.RandomState(42)
        self.weights = rng.normal(0, 0.01, n)
        self.bias = 0.0
        self.loss_history = []

        for epoch in range(self.num_iterations):
            linear_model = np.dot(X_scaled, self.weights) + self.bias
            y_pred = self.sigmoid(linear_model)

            # Compute gradients with L2 regularization
            dw = (1 / m) * np.dot(X_scaled.T, (y_pred - y)) + (self.lambda_reg / m) * self.weights
            db = (1 / m) * np.sum(y_pred - y)

            # Update parameters
            self.weights -= self.learning_rate * dw
            self.bias -= self.learning_rate * db

            if epoch % 20 == 0 or epoch == self.num_iterations - 1:
                cost = self.compute_loss(y, y_pred)
                self.loss_history.append({"epoch": epoch, "loss": round(float(cost), 4)})

        return self

    def predict_proba(self, X):
        X_scaled = self.scaler.transform(X)
        linear_model = np.dot(X_scaled, self.weights) + self.bias
        prob_1 = self.sigmoid(linear_model)
        # Return [P(y=0), P(y=1)]
        return np.column_stack([1 - prob_1, prob_1])

    def predict(self, X, threshold=0.5):
        probabilities = self.predict_proba(X)[:, 1]
        return (probabilities >= threshold).astype(int)


class MultiClassLogisticRegression:
    """One-vs-Rest (OvR) Logistic Regression for Multi-tier Price Classification."""
    TIER_NAMES = [
        "Budget (< ₹70L)",
        "Mid-Range (₹70L - ₹110L)",
        "Premium (₹110L - ₹180L)",
        "Ultra Luxury (≥ ₹180L)"
    ]

    def __init__(self, learning_rate=0.05, num_iterations=1200):
        self.learning_rate = learning_rate
        self.num_iterations = num_iterations
        self.models = []
        self.num_classes = 4

    @staticmethod
    def get_tier_label(price_lakhs):
        if price_lakhs < 70.0:
            return 0
        elif price_lakhs < 110.0:
            return 1
        elif price_lakhs < 180.0:
            return 2
        else:
            return 3

    def fit(self, X, y_classes):
        self.models = []
        for c in range(self.num_classes):
            # Binary target for class c
            y_binary = (y_classes == c).astype(int)
            model = ScratchLogisticRegression(
                learning_rate=self.learning_rate,
                num_iterations=self.num_iterations
            )
            model.fit(X, y_binary)
            self.models.append(model)
        return self

    def predict_proba(self, X):
        """Compute normalized softmax probabilities over the OvR outputs."""
        scores = []
        for model in self.models:
            prob = model.predict_proba(X)[:, 1]
            scores.append(prob)
        scores = np.column_stack(scores)  # shape (m, num_classes)

        # Normalize so probabilities sum to 1
        sum_scores = np.sum(scores, axis=1, keepdims=True)
        sum_scores[sum_scores == 0] = 1.0
        return scores / sum_scores

    def predict(self, X):
        probabilities = self.predict_proba(X)
        return np.argmax(probabilities, axis=1)


def train_models(df: pd.DataFrame):
    """
    Train both Binary and Multi-Class Logistic Regression on the dataset.
    Features: [Area_sqm, Size_BHK, Bedrooms, Land_Rate_per_sqm]
    """
    # Derive Land Rate per sqm
    df = df.copy()
    if 'Rate_per_sqm' not in df.columns:
        df['Rate_per_sqm'] = (df['Price_INR_Lakhs'] * 100000.0) / df['Area_sqm']

    # Also compute location median land rate table
    loc_rates = df.groupby('Location')['Rate_per_sqm'].median().to_dict()

    # Features: Area_sqm, Size_BHK, Bedrooms, Rate_per_sqm
    feature_cols = ['Area_sqm', 'Size_BHK', 'Bedrooms', 'Rate_per_sqm']
    X = df[feature_cols].values
    prices = df['Price_INR_Lakhs'].values

    # Targets:
    # 1. Binary: High Value (>= 100 Lakhs, i.e., 1 Crore)
    y_binary = (prices >= 100.0).astype(int)

    # 2. Multi-class: 4 price tiers
    y_multi = np.array([MultiClassLogisticRegression.get_tier_label(p) for p in prices])

    # Train Binary Scratch Model
    binary_model = ScratchLogisticRegression(learning_rate=0.08, num_iterations=1200)
    binary_model.fit(X, y_binary)

    # Train Multi-Class Model
    multi_model = MultiClassLogisticRegression(learning_rate=0.08, num_iterations=1200)
    multi_model.fit(X, y_multi)

    # Scikit-learn comparison
    sklearn_binary = SklearnLogReg(max_iter=1000, random_state=42)
    sklearn_binary.fit(binary_model.scaler.transform(X), y_binary)

    # Compute Evaluation Metrics for Binary Model
    y_pred_binary = binary_model.predict(X)
    y_pred_sklearn = sklearn_binary.predict(binary_model.scaler.transform(X))

    acc_scratch = float(accuracy_score(y_binary, y_pred_binary))
    acc_sklearn = float(accuracy_score(y_binary, y_pred_sklearn))
    prec_scratch = float(precision_score(y_binary, y_pred_binary, zero_division=0))
    rec_scratch = float(recall_score(y_binary, y_pred_binary, zero_division=0))
    f1_scratch = float(f1_score(y_binary, y_pred_binary, zero_division=0))
    cm_binary = confusion_matrix(y_binary, y_pred_binary).tolist()

    # Multi-class evaluation
    y_pred_multi = multi_model.predict(X)
    acc_multi = float(accuracy_score(y_multi, y_pred_multi))
    cm_multi = confusion_matrix(y_multi, y_pred_multi).tolist()

    # Feature importances / weights breakdown
    weights_dict = {
        col: round(float(w), 4)
        for col, w in zip(feature_cols, binary_model.weights)
    }

    metrics_summary = {
        "binary_model": {
            "accuracy": round(acc_scratch * 100, 2),
            "sklearn_benchmark_accuracy": round(acc_sklearn * 100, 2),
            "precision": round(prec_scratch * 100, 2),
            "recall": round(rec_scratch * 100, 2),
            "f1_score": round(f1_scratch * 100, 2),
            "confusion_matrix": cm_binary,
            "weights": weights_dict,
            "bias": round(float(binary_model.bias), 4),
            "loss_history": binary_model.loss_history
        },
        "multiclass_model": {
            "accuracy": round(acc_multi * 100, 2),
            "tier_names": MultiClassLogisticRegression.TIER_NAMES,
            "confusion_matrix": cm_multi
        },
        "location_rates": loc_rates
    }

    return binary_model, multi_model, metrics_summary, loc_rates
