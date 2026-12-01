# GoaEstates AI: DSA & Logistic Regression House Price Prediction Platform

A full-stack **Data Structures & Algorithms (DSA)** and **Machine Learning** application built with **Python**, **NumPy**, **Flask**, and **React**.

The platform estimates residential house valuations across 19 coastal and inland micro-markets in Goa, using **micro-location land rates**, **built-up area**, **BHK configurations**, and **Logistic Regression** (Binary & Multi-Class Softmax). It pairs this with 5 core classical Data Structures & Graph Algorithms to achieve sub-millisecond retrieval, spatial indexing, and commute routing.

---

## 🌟 Key Features

### 1. 🏠 House Price Predictor & Classifier
- **Micro-Market Land Rate Engine**: Auto-populates empirical median land rates per square meter (e.g., ₹150,845/sqm in Assagao, ₹124,104/sqm in Panjim, ₹54,891/sqm in Ponda), with an interactive slider for custom land rate sensitivity analysis.
- **Continuous Valuation**: Dynamic calculation calibrated against empirical market transactions, providing both exact price in Lakhs/Crores and 6% confidence bands.
- **Multi-Class Logistic Regression (Price Tiers)**:
  - Class 0: **Budget / Affordable** (< ₹70 Lakhs)
  - Class 1: **Mid-Range** (₹70L – ₹110L)
  - Class 2: **Premium** (₹110L – ₹180L)
  - Class 3: **Ultra Luxury** (≥ ₹180L)
  - Visualized with animated probability distribution bars.
- **Binary Logistic Regression (Investment Grade)**:
  - Classifies whether a property qualifies as a High-Value / Luxury Investment ($\text{Price} \ge \text{₹1 Crore}$).
  - Live SVG Sigmoid curve $\sigma(z) = \frac{1}{1 + e^{-z}}$ displaying the property's logit score $z$ and decision boundary.
- **K-D Tree Nearest Comparables**:
  - Automatically identifies the 4 most similar properties in 4D space with percentage similarity scores.

### 2. 🧠 Interactive DSA Algorithmic Playground
- **Trie Prefix Search**: Real-time autocomplete for location querying in $O(L + K)$ time, showing character-by-character traversal path from root.
- **K-D Tree (4-Dimensional Spatial BST)**: Multidimensional similarity search across $[Area, BHK, Bedrooms, Price]$, with tree branch-and-bound pruning in $O(\log N)$.
- **Binary Heap Priority Queue**: Min-Heap and Max-Heap implementations supporting $O(N)$ linear heapify and $O(\log N)$ extraction of Top-K Cheapest, Top-K Luxury, and Best Value (Lowest rate/sqm) deals.
- **Goa Road Network Graph (Dijkstra's Algorithm)**: Adjacency list topology of 19 Goa towns and major transit hubs (Mopa Airport GOX & Dabolim Airport GOI), computing shortest travel distance, transit duration, and route segments in $O((V + E) \log V)$.
- **Sorting Algorithm Race**: Side-by-side benchmark comparing **MergeSort**, **QuickSort**, **HeapSort**, and **TimSort** with exact counts of comparisons, swaps/moves, and wall-clock execution time in milliseconds.
- **Custom Polynomial Hash Map**: Hash table with rolling polynomial hash function $H(s) = \sum s[i] \cdot 31^i \pmod M$, separate chaining, and live collision/load factor diagnostics.

### 3. 📊 Dataset Explorer & Analytics
- Browse and filter all 300 properties by location, BHK, and price bracket with pagination.
- Real-time aggregate KPI metrics (Average Price, Median Land Rate, Range).

### 4. 📈 ML Model Metrics & Formulations
- **Binary Model Accuracy**: 96.67% (Precision: 96.8%, Recall: 96.7%, F1: 96.7%).
- **Multi-Class Accuracy**: 78.0%.
- Interactive Confusion Matrix, learned feature weights, and loss reduction curve over 1,200 gradient descent epochs.

---

## 📐 Algorithmic Complexity Table

| Subsystem | Data Structure / Algorithm | Query Time | Build Time | Space Complexity | Real Estate Function |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Location Autocomplete** | Trie (Prefix Tree) | $O(L + K)$ | $O(N \cdot L)$ | $O(\Sigma \cdot L \cdot N)$ | Instant keystroke location matching |
| **Spatial Similarity Search** | K-D Tree ($k=4$) | $O(\log N)$ avg | $O(N \log N)$ | $O(N)$ | Finds closest comparable listings |
| **Top-K Deal Filtering** | Binary Min/Max Heap | $O(K \log N)$ | $O(N)$ Heapify | $O(N)$ In-Place | Extracts cheapest / most luxury homes |
| **Commute & Road Graph** | Graph + Dijkstra (PQ) | $O((V+E)\log V)$| $O(V + E)$ | $O(V + E)$ | Shortest distance & travel time to hubs |
| **Land Rate Cache** | Polynomial Hash Table | $O(1)$ Amortized | $O(N)$ | $O(M)$ Buckets | Micro-market land rate fast lookup |
| **Listing Benchmarks** | MergeSort / QuickSort | $O(N \log N)$ | - | $O(N)$ / $O(\log N)$ | Sorts listings with step counters |
| **Price Tier Classification**| Logistic Regression | $O(D)$ | $O(\text{Epochs} \cdot N \cdot D)$ | $O(D)$ | Probabilistic tier prediction |

---

## 🧮 Mathematical Formulation of Logistic Regression

### 1. Standardized Features
Each feature vector $x = [\text{Area}, \text{BHK}, \text{Bedrooms}, \text{Land Rate}]$ is normalized:
$$z_j = \frac{x_j - \mu_j}{\sigma_j}$$

### 2. Sigmoid Activation
The linear combination is mapped to probability space:
$$z = w^T x + b = \sum_{j=1}^D w_j x_j + b$$
$$\sigma(z) = \frac{1}{1 + e^{-z}}$$

### 3. Binary Cross-Entropy Loss with L2 Regularization
$$J(w, b) = -\frac{1}{m} \sum_{i=1}^m \left[ y^{(i)} \ln(\hat{y}^{(i)}) + (1 - y^{(i)}) \ln(1 - \hat{y}^{(i)}) \right] + \frac{\lambda}{2m} \|w\|_2^2$$

### 4. Batch Gradient Descent Updates
$$\frac{\partial J}{\partial w} = \frac{1}{m} X^T (\hat{y} - y) + \frac{\lambda}{m} w$$
$$\frac{\partial J}{\partial b} = \frac{1}{m} \sum_{i=1}^m (\hat{y}^{(i)} - y^{(i)})$$
$$w := w - \alpha \frac{\partial J}{\partial w}, \quad b := b - \alpha \frac{\partial J}{\partial b}$$

---

## 🚀 Quick Start Guide

### Option 1: One-Click Launch (Recommended)
Run the automated runner script which starts the Flask backend and opens the React web app:
```bash
python run_app.py
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser.

---

### Option 2: Development Mode (Hot-Reloading)

#### 1. Start Python Flask API (Port 5000)
```bash
python backend/app.py
```

#### 2. Start React Vite Dev Server (Port 3000)
In a separate terminal:
```bash
cd frontend
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser. All `/api` requests are automatically proxied to Flask.

---

## 📁 Project Directory Structure

```
dsa project/
├── data/
│   └── goa_house_prices.csv        # 300 Goa property listings dataset
├── backend/
│   ├── dsa/                        # Pure Python Data Structures & Algorithms
│   │   ├── __init__.py
│   │   ├── trie.py                 # Trie for prefix autocomplete & frequency
│   │   ├── kd_tree.py              # 4D K-D Tree for spatial similarity search
│   │   ├── heap.py                 # Min/Max Binary Heap for Top-K deals
│   │   ├── graph.py                # Goa Road Network with Dijkstra's algorithm
│   │   ├── hash_map.py             # Polynomial rolling hash map with chaining
│   │   └── sorting.py              # MergeSort, QuickSort, HeapSort with benchmarks
│   ├── ml/                         # Machine Learning engine
│   │   ├── __init__.py
│   │   ├── logistic_regression.py  # Binary & Multi-Class Logistic Regression from scratch
│   │   └── price_engine.py         # House price prediction & KD-Tree comparables
│   ├── app.py                      # Flask REST API + Static React Server
│   └── requirements.txt
├── frontend/                       # Modern React 19 + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Header navigation & API status
│   │   │   ├── PricePredictor.jsx  # Price estimation + Sigmoid visualizer
│   │   │   ├── DsaPlayground.jsx   # Interactive visualizer for all 5 DSA structures
│   │   │   ├── DatasetExplorer.jsx # Table of 300 properties with filters
│   │   │   ├── ModelMetrics.jsx    # Confusion matrix, weights & loss curves
│   │   │   └── DsaDocumentation.jsx# Technical architecture & Big-O guide
│   │   ├── api.js                  # Frontend REST API client
│   │   ├── App.jsx                 # Main application controller
│   │   ├── main.jsx
│   │   └── index.css               # Tailwind CSS styles
│   ├── dist/                       # Production build of React app
│   ├── vite.config.js              # Vite config with API proxy
│   └── package.json
├── run_app.py                      # Single-command launcher script
└── README.md
```

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check & record count |
| `GET` | `/api/dataset` | Paginated property listings with summary KPIs |
| `GET` | `/api/locations` | 19 unique micro-markets with median & mean land rates |
| `POST` | `/api/predict` | House price estimation & Logistic Regression tier probabilities |
| `GET` | `/api/trie/autocomplete?prefix=...` | Trie prefix search with character traversal path |
| `POST` | `/api/kdtree/search` | K-Nearest Neighbors search in 4D feature space |
| `POST` | `/api/heap/top-k` | Priority Queue extraction (Cheapest, Luxury, Best Value) |
| `GET` | `/api/graph/shortest-path?start=...&end=...` | Dijkstra shortest path, distances, and travel time |
| `GET` | `/api/hashmap/diagnostics` | Custom hash map collision count and load factor |
| `POST` | `/api/sorting/benchmark` | MergeSort vs QuickSort vs HeapSort performance comparison |
| `GET` | `/api/ml/metrics` | Model accuracy, weights, loss curves, confusion matrices |

---

## 🎓 Academic Highlights
- **No external black-box libraries for core algorithms**: The Trie, K-D Tree, Binary Heap, Dijkstra Graph, Hash Table, and Logistic Regression with Gradient Descent are all hand-crafted in pure Python.
- **Demonstrates algorithmic selection**: Explains why specific data structures were chosen based on time/space trade-offs (e.g. why a K-D Tree outperforms a flat Euclidean scan, why a Trie outperforms linear regex search).
- **Interactive Visualizations**: React UI visually demonstrates how each data structure behaves with live counters and animations.
#   D s a _ p r o j e c t  
 