import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import { getManagerAnalytics, getDetailedAnalytics } from '../../lib/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const TopProductsChart = ({ data }) => {
  if (!data?.topProducts?.length) return null;

  const products = data.topProducts.slice(0, 5);
  const maxValue = Math.max(...products.map(p => p.totalSold));
  
  const chartData = {
    labels: products.map(p => p.productName),
    datasets: [{
      label: 'Units Sold',
      data: products.map(p => p.totalSold),
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'],
      borderWidth: 1
    }]
  };

  const options = {
    responsive: false,
    maintainAspectRatio: false,
    scales: {
      y: {
        // Let Chart.js determine min/max dynamically
        ticks: { stepSize: Math.ceil(maxValue / 5) }
      }
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-4">Top 5 Selling Products</h3>
      <Bar data={chartData} options={options} width="400" height="200" />
    </div>
  );
};

const SalesTrendChart = ({ data }) => {
  if (!data?.salesTrends?.length) return null;

  const revenues = data.salesTrends.map(d => d.revenue);
  const maxRevenue = Math.max(...revenues);
  const minRevenue = Math.min(...revenues);
  
  const chartData = {
    labels: data.salesTrends.map(d => new Date(d.date).toLocaleDateString()),
    datasets: [{
      label: 'Daily Revenue ($)',
      data: revenues,
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  const options = {
    responsive: false,
    maintainAspectRatio: false,
    scales: {
      y: {
          // Let Chart.js determine min/max dynamically
        max: Math.ceil(maxRevenue * 1.1),
        ticks: { stepSize: Math.ceil((maxRevenue - minRevenue) / 5) }
      }
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-4">Sales Trend (Last 30 Days)</h3>
      <Line data={chartData} options={options} width="400" height="200" />
    </div>
  );
};

const OrderStatusChart = ({ data }) => {
  if (!data?.ordersByStatus?.length) return null;

  const chartData = {
    labels: data.ordersByStatus.map(s => s.status),
    datasets: [{
      data: data.ordersByStatus.map(s => s._count),
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']
    }]
  };

  const options = {
    responsive: false,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' }
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-4">Orders by Status</h3>
      <Doughnut data={chartData} options={options} width="300" height="200" />
    </div>
  );
};

const CategoryPerformanceChart = ({ data }) => {
  if (!data?.categoryPerformance?.length) return null;

  const revenues = data.categoryPerformance.map(c => c.revenue);
  const maxRevenue = Math.max(...revenues);
  
  const chartData = {
    labels: data.categoryPerformance.map(c => c.category),
    datasets: [{
      label: 'Revenue ($)',
      data: revenues,
      backgroundColor: '#8B5CF6',
      borderWidth: 1
    }]
  };

  const options = {
    responsive: false,
    maintainAspectRatio: false,
    scales: {
      y: {
        // Let Chart.js determine min/max dynamically
        ticks: { stepSize: Math.ceil(maxRevenue / 5) }
      }
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-4">Category Performance</h3>
      <Bar data={chartData} options={options} width="400" height="200" />
    </div>
  );
};

const MonthlyTrendChart = ({ data }) => {
  if (!data?.monthlyTrends?.length) return null;

  const revenues = data.monthlyTrends.map(m => m.revenue);
  const maxRevenue = Math.max(...revenues);
  const minRevenue = Math.min(...revenues);
  
  const chartData = {
    labels: data.monthlyTrends.map(m => m.month),
    datasets: [{
      label: 'Monthly Revenue ($)',
      data: revenues,
      borderColor: '#F59E0B',
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  const options = {
    responsive: false,
    maintainAspectRatio: false,
    scales: {
      y: {
        // Let Chart.js determine min/max dynamically
        ticks: { stepSize: Math.ceil((maxRevenue - minRevenue) / 5) }
      }
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-4">Monthly Revenue Trend</h3>
      <Line data={chartData} options={options} width="800" height="250" />
    </div>
  );
};

const DashboardContent = ({ title, message, data, detailedData, error, userRole }) => (
    <div className="p-8 bg-white rounded-xl shadow-2xl border-t-4 border-indigo-600">
        <h2 className="text-3xl font-bold mb-4 text-indigo-800">{title}</h2>
        <p className="text-sm font-medium mb-6 p-2 inline-block rounded-full bg-indigo-100 text-indigo-800">
            Current Role: {userRole}
        </p>
        
        {error ? (
            <p className="text-red-600 text-xl p-4 bg-red-50 border border-red-200 rounded-lg">
                <span className="font-bold">Access Denied:</span> {error}
            </p>
        ) : (
            <>
                <p className="text-gray-600 mb-6">{message}</p>
                
                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
                        <h3 className="font-semibold text-gray-700">Total Orders</h3>
                        <p className="text-3xl text-blue-600 font-bold">{data?.totalOrders || 0}</p>
                    </div>
                    <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
                        <h3 className="font-semibold text-gray-700">Total Revenue</h3>
                        <p className="text-3xl text-green-600 font-bold">${(data?.totalRevenue || 0).toFixed(2)}</p>
                    </div>
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <TopProductsChart data={data} />
                    <SalesTrendChart data={data} />
                    <OrderStatusChart data={data} />
                    <CategoryPerformanceChart data={detailedData} />
                </div>

                {/* Monthly Trend - Full Width */}
                <div className="mb-6">
                    <MonthlyTrendChart data={detailedData} />
                </div>

                {/* Top Products List */}
                {data?.topProducts?.length > 0 && (
                    <div className="bg-white p-4 rounded shadow">
                        <h3 className="font-semibold mb-4">Top Selling Products</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-2">Product</th>
                                        <th className="text-left py-2">Units Sold</th>
                                        <th className="text-left py-2">Orders</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.topProducts.slice(0, 10).map((product, index) => (
                                        <tr key={index} className="border-b">
                                            <td className="py-2">{product.productName}</td>
                                            <td className="py-2">{product.totalSold}</td>
                                            <td className="py-2">{product.orderCount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </>
        )}
        <p className="mt-6 text-gray-600 text-sm">
            This demonstrates **Role-Based Access Control (RBAC)**. This global endpoint is exclusively for **Managers**.
        </p>
    </div>
);

export default function ManagerDashboard() {
  const [data, setData] = useState(null);
  const [detailedData, setDetailedData] = useState(null);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    setUserRole(role);

    if (role !== 'MANAGER') {
      router.push('/');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [analyticsResponse, detailedResponse] = await Promise.all([
          getManagerAnalytics(),
          getDetailedAnalytics()
        ]);

        setData(analyticsResponse.data);
        setDetailedData(detailedResponse.data);
      } catch (err) {
        if (err.response && err.response.status === 403) {
            setError('403 Forbidden. You do not have the necessary MANAGER role permission.');
        } else {
            setError(`Network or API connectivity error: ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  if (!userRole) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <DashboardContent 
        title="Manager Dashboard: Global Analytics"
        message={data?.message || 'Comprehensive sales and operational analytics with visual insights'}
        data={data || {}}
        detailedData={detailedData || {}}
        error={error}
        userRole={userRole}
      />
      <div className="mt-8">
        <button 
          onClick={() => { localStorage.clear(); router.push('/'); }} 
          className="px-5 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
}