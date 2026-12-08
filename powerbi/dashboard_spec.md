# Power BI Dashboard Specification — E-Commerce

## Data model
Import `data/orders.csv`. Set `order_date` to Date, IDs to appropriate whole-number/text types, and quantity/unit_price to numeric. Create a Date table and relate it one-to-many to orders[order_date].

## Core DAX measures
```DAX
Gross Revenue = SUMX(orders, orders[quantity] * orders[unit_price])
Total Orders = DISTINCTCOUNT(orders[order_id])
Unique Customers = DISTINCTCOUNT(orders[customer_id])
Units Sold = SUM(orders[quantity])
Average Order Value = DIVIDE([Gross Revenue], [Total Orders])
Revenue per Customer = DIVIDE([Gross Revenue], [Unique Customers])
```

For repeat customers, create a customer-level summary with distinct order count, then calculate repeat customers and repeat customer rate. Compare with the notebook output.

## Page 1 — Executive Overview
- KPI cards: Gross Revenue, Total Orders, AOV, Unique Customers, Units Sold
- Monthly revenue line chart
- Revenue by category bar chart
- Slicers: date, region and category

## Page 2 — Product & Region
- Category revenue and units matrix
- Regional revenue and AOV ranking
- Category share by region

## Page 3 — Customer Insights
- Repeat vs one-time customer counts
- Customer revenue distribution
- RFM segment matrix using notebook export
- Top-customer table (use anonymized IDs only)

## Validation checklist
1. Reconcile gross revenue and distinct orders with SQL and Python.
2. Check date relationships and filter interactions.
3. Label the data as synthetic.
4. Save as `dashboard/ecommerce_sales_analytics.pbix` in Power BI Desktop.
