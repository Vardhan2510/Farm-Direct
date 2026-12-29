# FarmDirect — AI & Econometric Services Specification

**Project**: FarmDirect  
**Tagline**: "Better prices for farmers. Lower prices for consumers."

---

## 1. Overview

FarmDirect integrates algorithmic intelligence to eliminate informational asymmetries that traditional middlemen exploit. Rather than using black-box placeholders, the platform implements three domain-specific econometric and machine learning services:

1. **Fair Price Prediction Engine**: Computes fair gate prices for farmers and direct consumer pricing based on production economics, logistics overhead, seasonal factors, and retail mandi spreads.
2. **Agricultural Demand Forecasting Engine**: Projects seasonal demand curves and inventory velocity to prevent post-harvest glut and stockouts.
3. **Crop Quality Grading & Freshness Assessment**: Grades produce into standard Indian agricultural classifications (Grade A/B/C) with estimated shelf life and storage protocols.

---

## 2. Fair Price Prediction Engine

### Mathematical Model
Traditional middlemen take **40% to 60%** of the consumer rupee through cascading markups (village aggregators, commission agents, regional mandis, city wholesalers, neighborhood retail).

FarmDirect calculates prices via:

$$\text{Farmer Gate Price} = \text{Base Cost} \times (1 + \text{Profit Margin}) \times \text{Quality Factor} \times \text{Seasonal Index}$$

$$\text{Consumer Direct Price} = \text{Farmer Gate Price} + \text{Transit Cost} + \text{Packaging} + \text{Platform Fee (5\%)}$$

$$\text{Mandi Retail Benchmark} = \text{Farmer Gate Price} \times (1 + \text{Middleman Markup: 45-60\%})$$

$$\text{Consumer Savings (\%)} = \frac{\text{Mandi Retail Benchmark} - \text{Consumer Direct Price}}{\text{Mandi Retail Benchmark}} \times 100$$

### API Endpoint
- **Method**: `POST /api/ai/price-prediction`
- **Request Body**:
```json
{
  "cropName": "Tomato",
  "category": "Vegetables",
  "quantity": 100,
  "location": "Bhimavaram",
  "qualityGrade": "A"
}
```
- **Response Structure**:
```json
{
  "success": true,
  "data": {
    "recommendedFarmerPrice": 32.7,
    "directConsumerPrice": 37.7,
    "retailMandiPrice": 48.6,
    "consumerSavingsPercent": 22,
    "farmerEarningsPremiumPercent": 25,
    "confidence": 0.92,
    "currency": "INR",
    "unit": "kg",
    "breakdown": {
      "farmerSharePercent": 80,
      "transportPercent": 10,
      "packagingPercent": 5,
      "platformFeePercent": 5
    },
    "factors": [
      { "name": "Current Mandi Benchmark Spread", "impact": "High Positive" },
      { "name": "Local Godavari Harvest Season Supply", "impact": "Moderate" },
      { "name": "Grade A Quality Index", "impact": "+15% premium" }
    ]
  }
}
```

---

## 3. Demand Forecasting Engine

### Methodology
Combines historical regional consumption trends with seasonal agricultural cycles across Andhra Pradesh and national trade routes.

- **Inputs**: Crop name, category, geographic region, time horizon (3 to 6 months).
- **Outputs**: Projected monthly demand volume (kg), growth trend direction (`Growing`, `Stable`, `Declining`), confidence interval, peak harvest window.

### API Endpoint
- **Method**: `GET /api/ai/demand-forecast?cropName=Tomato&category=Vegetables&location=Bhimavaram`
- **Response Structure**:
```json
{
  "success": true,
  "data": {
    "cropName": "Tomato",
    "region": "Bhimavaram",
    "forecast": [
      { "month": "Oct 2026", "projectedDemandKg": 820, "trend": "+8%" },
      { "month": "Nov 2026", "projectedDemandKg": 945, "trend": "+15%" },
      { "month": "Dec 2026", "projectedDemandKg": 1100, "trend": "+16%" }
    ],
    "overallTrend": "Growing (+14% seasonal demand over next quarter)",
    "recommendation": "Maintain harvest pacing to capture peak festive demand."
  }
}
```

---

## 4. Quality Grading & Shelf Life Assessment

### Grading Criteria
Based on AGMARK standards:
- **Grade A (Premium / Export Quality)**: Uniform size, vibrant color, zero pest damage, harvested within 24 hours. Shelf life: 7–10 days.
- **Grade B (Good Table Grade)**: Minor cosmetic blemishes, excellent taste and nutrition, harvested within 48 hours. Shelf life: 5–7 days.
- **Grade C (Processing Grade)**: Overripe or irregular sizing, ideal for sauces, purees, or commercial cooking. Shelf life: 2–3 days.

### API Endpoint
- **Method**: `POST /api/ai/quality-analysis`
- **Request Body**:
```json
{
  "cropName": "Tomato",
  "harvestDate": "2026-09-05",
  "storageCondition": "Ambient Ventilated",
  "organic": true
}
```
- **Response Structure**:
```json
{
  "success": true,
  "data": {
    "cropName": "Tomato",
    "grade": "A",
    "freshness": "Optimal - Farm Fresh",
    "shelfLifeDays": 7,
    "confidenceScore": 0.94,
    "storageRecommendations": "Store in well-ventilated, shaded wooden crates at 15-18°C. Avoid direct moisture."
  }
}
```

---

## 5. Algorithmic Matchmaking Engine

The B2B Matchmaking Engine connects bulk buyers (restaurants, hostels, supermarkets) with local farmers based on a 5-dimension objective function:

$$\text{MatchScore} = (w_1 \cdot C_{\text{crop}}) + (w_2 \cdot P_{\text{prox}}) + (w_3 \cdot Pr_{\text{price}}) + (w_4 \cdot Cap_{\text{vol}}) + (w_5 \cdot R_{\text{rating}})$$

Where:
- $w_1 = 0.35$ (Crop & Variety Compatibility)
- $w_2 = 0.25$ (Proximity — Haversine distance in km)
- $w_3 = 0.15$ (Price competitiveness vs buyer max price)
- $w_4 = 0.15$ (Volume fulfillment capacity)
- $w_5 = 0.10$ (Farmer verification & verified customer rating)

Matches scoring $\ge 60\%$ are ranked and returned to the bulk buyer with direct contact and booking options.
