# E-Commerce Sales & Business Analytics

An end-to-end retail analytics case study using **Python, PostgreSQL SQL and Power BI**. It examines order revenue, product categories, customer value, repeat purchasing and regional performance.

> **Dataset notice:** The included 855 order-line rows are generated synthetic data. They do not represent a real retailer or real customers.

## Business questions
1. How do revenue and order volume change month to month?
2. Which product categories and regions contribute the most revenue?
3. What are average order value (AOV) and repeat-purchase rate?
4. Which customers contribute the highest lifetime revenue?
5. What additional information is needed before making commercial decisions?

## Repository structure
- `data/orders.csv` — synthetic order-line dataset
- `notebooks/01_analysis.ipynb` — validation, EDA, KPI analysis, RFM-style segmentation and charts
- `sql/analysis.sql` — PostgreSQL queries with CTEs and window functions
- `powerbi/dashboard_spec.md` — report design, DAX measures and validation
- `docs/business_recommendations.md` — decision hypotheses and limitations
- `requirements.txt` — Python dependencies

## Run locally
```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cd notebooks
jupyter lab
```
Open `01_analysis.ipynb` and run all cells. The notebook reads `../data/orders.csv` and writes processed tables to `../data/processed/`.

## KPI definitions
- **Gross revenue:** sum of quantity × unit price.
- **Orders:** distinct order IDs.
- **AOV:** gross revenue ÷ distinct orders.
- **Repeat customer rate:** customers with more than one distinct order ÷ all customers.
- **Customer revenue:** sum of line-item revenue by customer.

## Power BI
Import `data/orders.csv`, follow `powerbi/dashboard_spec.md`, validate measures against Python and SQL, and save your own `.pbix` using Power BI Desktop. The PBIX binary is not included.

## Caveats
Synthetic data only. Discounts, refunds, taxes, shipping, product costs and marketing spend are not modeled. Findings are illustrative and do not establish causation.

## Author
Chitrang
