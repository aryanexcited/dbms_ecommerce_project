import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { getStoreInventory, getStoreOrders, updateOrderStatus as updateStatus } from '../../lib/api';

export default function Dashboard() {
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role !== 'STORE_OWNER') {
      router.push('/');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, ordRes] = await Promise.all([
        getStoreInventory(),
        getStoreOrders()
      ]);
      setInventory(invRes.data);
      setOrders(ordRes.data);
    } catch (err) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await updateStatus(orderId, status);
      fetchData(); // Refresh data
      alert(`Order ${status.toLowerCase()} successfully!`);
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Store Owner Dashboard</h1>
        <button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
          Logout
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-bold mb-4">Inventory ({inventory.length})</h2>
          <div className="space-y-2">
            {inventory.slice(0, 5).map(item => (
              <div key={item.id} className="border-b pb-2">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-gray-600">Stock: {item.inventory?.stockQuantity || 0}</p>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-bold mb-4">Recent Orders ({orders.length})</h2>
          <div className="space-y-4">
            {orders.slice(0, 5).map(order => (
              <div key={order.id} className="border p-3 rounded">
                <p className="font-semibold">${order.totalAmount}</p>
                <p className="text-sm text-gray-600">Status: {order.status}</p>
                <p className="text-xs text-gray-500">Customer: {order.user.email}</p>
                <div className="mt-2 flex gap-2">
                  {order.status === 'PENDING' && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, 'SHIPPED')}
                      className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
                    >
                      Ship
                    </button>
                  )}
                  {order.status === 'SHIPPED' && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, 'DELIVERED')}
                      className="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
                    >
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}