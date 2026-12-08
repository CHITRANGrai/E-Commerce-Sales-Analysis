-- E-Commerce Sales Analytics | PostgreSQL
-- Source table: orders(order_id, order_date, customer_id, product_category, quantity, unit_price, region)

-- 1. Executive KPIs
SELECT SUM(quantity*unit_price) AS gross_revenue, COUNT(DISTINCT order_id) AS orders, COUNT(DISTINCT customer_id) AS customers, SUM(quantity*unit_price)/NULLIF(COUNT(DISTINCT order_id),0) AS average_order_value FROM orders;

-- 2. Monthly revenue and month-over-month growth (CTE + window function)
WITH monthly AS (SELECT DATE_TRUNC('month',order_date)::date AS month, SUM(quantity*unit_price) AS revenue, COUNT(DISTINCT order_id) AS orders FROM orders GROUP BY 1)
SELECT month,revenue,orders,LAG(revenue) OVER(ORDER BY month) AS prior_revenue, ROUND(100.0*(revenue-LAG(revenue) OVER(ORDER BY month))/NULLIF(LAG(revenue) OVER(ORDER BY month),0),2) AS revenue_mom_pct FROM monthly ORDER BY month;

-- 3. Category contribution and cumulative revenue share
WITH c AS (SELECT product_category,SUM(quantity*unit_price) AS revenue FROM orders GROUP BY 1)
SELECT product_category,revenue,ROUND(100.0*revenue/SUM(revenue) OVER(),2) AS share_pct,ROUND(100.0*SUM(revenue) OVER(ORDER BY revenue DESC)/SUM(revenue) OVER(),2) AS cumulative_share_pct FROM c ORDER BY revenue DESC;

-- 4. Regional performance
SELECT region,SUM(quantity*unit_price) AS revenue,COUNT(DISTINCT order_id) AS orders,COUNT(DISTINCT customer_id) AS customers,ROUND(SUM(quantity*unit_price)/NULLIF(COUNT(DISTINCT order_id),0),2) AS aov FROM orders GROUP BY region ORDER BY revenue DESC;

-- 5. Customer lifetime revenue proxy and order frequency
WITH customer_orders AS (SELECT customer_id,order_id,SUM(quantity*unit_price) AS order_value FROM orders GROUP BY customer_id,order_id)
SELECT customer_id,COUNT(*) AS order_count,SUM(order_value) AS lifetime_revenue,AVG(order_value) AS average_order_value FROM customer_orders GROUP BY customer_id ORDER BY lifetime_revenue DESC;

-- 6. Repeat-customer rate
WITH frequency AS (SELECT customer_id,COUNT(DISTINCT order_id) AS orders FROM orders GROUP BY customer_id)
SELECT COUNT(*) AS customers,COUNT(*) FILTER(WHERE orders>1) AS repeat_customers,ROUND(100.0*COUNT(*) FILTER(WHERE orders>1)/COUNT(*),2) AS repeat_rate_pct FROM frequency;

-- 7. Top 3 categories in each region (portable window-function pattern)
WITH regional AS (SELECT region,product_category,SUM(quantity*unit_price) AS revenue FROM orders GROUP BY 1,2), ranked AS (SELECT *,DENSE_RANK() OVER(PARTITION BY region ORDER BY revenue DESC) AS category_rank FROM regional)
SELECT region,product_category,revenue,category_rank FROM ranked WHERE category_rank<=3 ORDER BY region,category_rank;

-- 8. Order value bands
WITH order_values AS (SELECT order_id,SUM(quantity*unit_price) AS order_value FROM orders GROUP BY order_id)
SELECT CASE WHEN order_value<100 THEN '<100' WHEN order_value<250 THEN '100-249' WHEN order_value<500 THEN '250-499' ELSE '500+' END AS value_band,COUNT(*) AS orders FROM order_values GROUP BY 1 ORDER BY 1;
