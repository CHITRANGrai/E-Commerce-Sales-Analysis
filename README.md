# E-Commerce Sales Analysis

End-to-end sales analytics using Python and SQL. The project generates a reproducible synthetic order dataset, calculates revenue KPIs, explores category/region performance, and exports chart-ready summaries.

## Stack
Python, pandas, NumPy, Matplotlib, SQL; Power BI-ready CSV outputs.

## Run
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python src/analysis.py
```

## Outputs
`outputs/orders.csv`, `kpis.csv`, `monthly_revenue.csv`, `category_revenue.csv`, and PNG charts.

## Questions explored
- What are total revenue, order count, and average order value?
- Which product categories and regions contribute most?
- How does revenue change month to month?
- Which customers have the highest lifetime spend?

## Data
Synthetic sample data generated with a fixed random seed. No real customer or payment data is used. Load the CSV outputs into Power BI for an interactive dashboard.