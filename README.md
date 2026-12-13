# E-Commerce Sales & Business Analytics

An end-to-end retail analytics case study using **Python, PostgreSQL SQL and Power BI**. It examines order revenue, product categories, customer value, repeat purchasing and regional performance.

**Live view:** https://ecommerce-sales-analysis-two.vercel.app

**Power BI:** open `powerbi/SalesAnalysis.pbip` in Power BI Desktop and press Refresh. The query reads `data/orders.csv`. On another computer, set that file path under Transform data. Full file: 855 lines, extended sales $318,168.78, revenue per line $372.13. That figure is not an average order value, and there is no cost, so it is not profit. Highest month is May 2024 at $36,010.37.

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

## Measured findings (synthetic dataset)

The notebook was executed successfully against the included synthetic dataset (855 order-line records). The following figures are calculated from the committed CSV; they are portfolio demonstration results, not real company performance.

- **Extended sales revenue:** $318,168.78, calculated as quantity × unit price across all order lines.
- **Revenue per order line:** $372.13 (not average order value; the file contains order lines and may repeat order IDs).
- **Largest category by revenue:** Electronics, $135,431.27 (42.6% of revenue).
- **Regional revenue:** East $85,426.21; South $80,222.77; North $76,431.84; West $76,087.96.
- **Highest revenue month:** May 2024, $36,010.37.

**Interpretation:** Electronics is the largest revenue contributor in this sample. Regional totals are relatively close, so the dashboard should show category mix and monthly movement alongside regional comparisons.

> Data is synthetic. Findings are descriptive and should not be presented as real business results.

## Power BI report status

The report layout and DAX measures are specified in [powerbi/dashboard_spec.md](powerbi/dashboard_spec.md). A genuine Power BI Desktop report (.pbix) and screenshots have not yet been added.
