import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      const role = localStorage.getItem('userRole');
      
      if (token && role) {
        // Redirect based on role
        switch (role) {
          case 'MANAGER':
            router.push('/manager/dashboard');
            break;
          case 'STORE_OWNER':
            router.push('/portal/dashboard');
            break;
          case 'CUSTOMER':
            router.push('/shop');
            break;
          default:
            break;
        }
      }
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white shadow-2xl rounded-2xl p-12 text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          🛒 E-commerce System
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Multi-role inventory and order management platform
        </p>
        
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="p-6 bg-blue-50 rounded-lg border-2 border-blue-200">
            <div className="text-4xl mb-2">👤</div>
            <h3 className="font-bold text-lg mb-2">Customer</h3>
            <p className="text-sm text-gray-600">Browse products and place orders</p>
          </div>
          <div className="p-6 bg-green-50 rounded-lg border-2 border-green-200">
            <div className="text-4xl mb-2">🏪</div>
            <h3 className="font-bold text-lg mb-2">Store Owner</h3>
            <p className="text-sm text-gray-600">Manage inventory and orders</p>
          </div>
          <div className="p-6 bg-purple-50 rounded-lg border-2 border-purple-200">
            <div className="text-4xl mb-2">📊</div>
            <h3 className="font-bold text-lg mb-2">Manager</h3>
            <p className="text-sm text-gray-600">View analytics and oversight</p>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Link href="/login">
            <button className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition duration-150 shadow-lg">
              Sign In
            </button>
          </Link>
          <Link href="/register">
            <button className="px-8 py-3 bg-white text-indigo-600 border-2 border-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition duration-150">
              Register
            </button>
          </Link>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Test Accounts: manager@test.com | owner@test.com | customer@test.com
            <br />
            Password: password123
          </p>
        </div>
      </div>
    </div>
  );
}
