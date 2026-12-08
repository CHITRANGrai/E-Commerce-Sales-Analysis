-- Expected table: orders
SELECT COUNT(DISTINCT order_id) AS orders, COUNT(DISTINCT customer_id) AS customers,
       ROUND(SUM(revenue),2) AS total_revenue, ROUND(AVG(revenue),2) AS average_order_value
FROM orders;

SELECT DATE_TRUNC('month', order_date) AS month, ROUND(SUM(revenue),2) AS revenue
FROM orders GROUP BY 1 ORDER BY 1;

SELECT category, region, ROUND(SUM(revenue),2) AS revenue
FROM orders GROUP BY category, region ORDER BY revenue DESC;

SELECT customer_id, COUNT(DISTINCT order_id) AS orders, ROUND(SUM(revenue),2) AS lifetime_revenue
FROM orders GROUP BY customer_id ORDER BY lifetime_revenue DESC LIMIT 10;