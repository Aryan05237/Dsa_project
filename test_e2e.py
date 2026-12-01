from backend.app import app

client = app.test_client()

print('=== 1. Testing Health API ===')
r = client.get('/api/health')
assert r.status_code == 200
assert r.json.get('mode') == 'regression'
print('Health OK:', r.json)

print('\n=== 2. Testing Locations API ===')
r = client.get('/api/locations')
assert r.status_code == 200
locations = r.json['locations']
assert len(locations) > 0
print(f"Retrieved {len(locations)} locations. Top location: {locations[0]['location']} with rate ₹{locations[0]['median_rate']}/sqm")

print('\n=== 3. Testing Dataset API ===')
r = client.get('/api/dataset?page=1&limit=10')
assert r.status_code == 200
assert len(r.json['data']) == 10
print(f"Dataset OK: {r.json['stats']['total_properties']} total properties")

print('\n=== 4. Testing Price Prediction (Logistic Regression Mode) ===')
test_cases = [
    {'location': 'Assagao', 'area_sqm': 160.0, 'size_bhk': 3, 'bedrooms': 3},
    {'location': 'Ponda', 'area_sqm': 50.0, 'size_bhk': 1, 'bedrooms': 1},
    {'location': 'Panjim', 'area_sqm': 110.0, 'size_bhk': 2, 'bedrooms': 2}
]
for tc in test_cases:
    res = client.post('/api/predict', json=tc)
    assert res.status_code == 200
    p = res.json
    assert 'comparable_properties' not in p
    assert 'kd_nodes_searched' not in p
    loc = tc['location']
    bhk = tc['size_bhk']
    area = tc['area_sqm']
    val = p['price_prediction']['formatted_inr']
    tier = p['logistic_regression']['multiclass']['predicted_tier']
    prob = p['logistic_regression']['binary']['probability_high_value']
    print(f"{loc} ({bhk} BHK, {area} sqm): Valuation = {val} | Tier = {tier} | High-Val Prob = {prob}%")

print('\n=== 5. Verifying Other Models Are Removed ===')
for removed_route in ['/api/trie/autocomplete?prefix=Va', '/api/graph', '/api/ml/metrics']:
    r = client.get(removed_route)
    # Catch-all SPA route serves index.html (200) or 404, not JSON model output
    assert not r.is_json, f"Expected {removed_route} to be removed"
print('All non-regression model endpoints removed.')

print('\n=== 6. Testing React Static UI Serving ===')
r = client.get('/')
assert r.status_code == 200
assert 'root' in r.get_data(as_text=True)
print('React Frontend HTML successfully served on / (Status: 200 OK)')

print('\n' + '=' * 50)
print('>>> ALL 6 VERIFICATION TESTS PASSED SUCCESSFULLY! <<<')
print('=' * 50)
