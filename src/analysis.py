from pathlib import Path
import numpy as np, pandas as pd
import matplotlib.pyplot as plt

OUT=Path("outputs"); OUT.mkdir(exist_ok=True)
rng=np.random.default_rng(42); n=2500
df=pd.DataFrame({"order_id":range(1,n+1),"order_date":pd.to_datetime(rng.choice(pd.date_range("2024-01-01","2025-12-31"),n)),"customer_id":rng.integers(1001,1551,n),"region":rng.choice(["North","South","East","West","Central"],n),"category":rng.choice(["Electronics","Home","Fashion","Beauty","Sports"],n),"quantity":rng.integers(1,5,n),"unit_price":rng.uniform(8,450,n).round(2),"discount_pct":rng.choice([0,.05,.10,.15,.20],n)})
df["revenue"]=(df.quantity*df.unit_price*(1-df.discount_pct)).round(2)
df=df.drop_duplicates("order_id").dropna()
df.to_csv(OUT/"orders.csv",index=False)
kpi=pd.DataFrame([{"orders":df.order_id.nunique(),"customers":df.customer_id.nunique(),"total_revenue":round(df.revenue.sum(),2),"average_order_value":round(df.revenue.mean(),2)}]); kpi.to_csv(OUT/"kpis.csv",index=False)
monthly=df.assign(month=df.order_date.dt.to_period("M").astype(str)).groupby("month",as_index=False).revenue.sum()
category=df.groupby("category",as_index=False).revenue.sum().sort_values("revenue",ascending=False)
monthly.to_csv(OUT/"monthly_revenue.csv",index=False); category.to_csv(OUT/"category_revenue.csv",index=False)
plt.figure(figsize=(10,5)); plt.plot(monthly.month,monthly.revenue); plt.xticks(rotation=70); plt.title("Monthly Revenue"); plt.tight_layout(); plt.savefig(OUT/"monthly_revenue.png",dpi=150); plt.close()
plt.figure(figsize=(8,5)); plt.bar(category.category,category.revenue); plt.title("Revenue by Category"); plt.tight_layout(); plt.savefig(OUT/"category_revenue.png",dpi=150); plt.close()
print(kpi.to_string(index=False)); print("\nCategory performance:\n",category.to_string(index=False))