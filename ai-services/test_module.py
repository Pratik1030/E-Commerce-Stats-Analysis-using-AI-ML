import matplotlib.pyplot as plt
from services.mongo_service import get_user_rfm_data
from services.clustering_model import run_clustering

rfm_data = get_user_rfm_data()
cluster_result, _ = run_clustering(rfm_data)

scatter = cluster_result['scatter_data']
colors_map = {0: 'green', 1: 'orange', 2: 'red'}

for point in scatter:
    plt.scatter(point['x'], point['y'],
                c=colors_map[point['cluster']], alpha=0.7)

plt.xlabel('Recency (days)')
plt.ylabel('Monetary ($)')
plt.title('Customer Clusters')
plt.show()