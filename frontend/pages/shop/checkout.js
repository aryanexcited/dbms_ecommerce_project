import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { getCart, createOrder, clearCart } from '../../lib/api';

export default function Checkout() {
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  });

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }
      const response = await getCart();
      if (!response.data?.items?.length) {
        router.push('/shop');
        return;
      }
      setCart(response.data);
    } catch (error) {
      console.error('Error loading cart:', error);
      router.push('/shop');
    }
  };

  const getTotalPrice = () => {
    return cart?.items?.reduce((total, item) => total + (item.product.price * item.quantity), 0).toFixed(2) || '0.00';
  };

  const getStoreId = () => {
    // Assuming all items in cart are from the same store
    return cart?.items?.length > 0 ? cart.items[0].product.storeId : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const orderData = {
        storeId: getStoreId(),
        items: cart.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        shippingAddress
      };

      await createOrder(orderData);
      await clearCart(); // Clear cart after successful order
      setSuccess(true);
      
      setTimeout(() => {
        const role = localStorage.getItem('userRole');
        if (role === 'MANAGER') {
          router.push('/manager/dashboard');
        } else if (role === 'STORE_OWNER') {
          router.push('/portal/dashboard');
        } else {
          router.push('/shop');
        }
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create order');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value
    });
  };

  if (success) {
    return (
      <div style={styles.container}>
        <div style={styles.successCard}>
          <h1 style={styles.successTitle}>✓ Order Placed Successfully!</h1>
          <p>Thank you for your order. You will be redirected to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Checkout</h1>
        <button onClick={() => router.push('/shop')} style={styles.backButton}>
          ← Back to Shop
        </button>
      </div>

      <div style={styles.content}>
        <div style={styles.formSection}>
          <h2>Shipping Address</h2>
          {error && <p style={styles.error}>{error}</p>}
          
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Street Address</label>
              <input
                type="text"
                name="street"
                value={shippingAddress.street}
                onChange={handleInputChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>City</label>
                <input
                  type="text"
                  name="city"
                  value={shippingAddress.city}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>State</label>
                <input
                  type="text"
                  name="state"
                  value={shippingAddress.state}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>ZIP Code</label>
                <input
                  type="text"
                  name="zipCode"
                  value={shippingAddress.zipCode}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Country</label>
                <input
                  type="text"
                  name="country"
                  value={shippingAddress.country}
                  onChange={handleInputChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} style={styles.submitButton}>
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </form>
        </div>

        <div style={styles.orderSummary}>
          <h2>Order Summary</h2>
          {cart?.items?.map(item => (
            <div key={item.id} style={styles.summaryItem}>
              <div>
                <h4>{item.product.name}</h4>
                <p style={styles.itemDetail}>Quantity: {item.quantity}</p>
                <p style={styles.itemDetail}>Unit Price: ${item.product.price.toFixed(2)}</p>
              </div>
              <p style={styles.itemPrice}>${(item.product.price * item.quantity).toFixed(2)}</p>
            </div>
          )) || []}
          <div style={styles.totalSection}>
            <h3>Total Amount</h3>
            <h2 style={styles.totalPrice}>${getTotalPrice()}</h2>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  backButton: {
    padding: '10px 20px',
    backgroundColor: '#757575',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '20px',
  },
  formSection: {
    backgroundColor: '#fff',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  form: {
    marginTop: '20px',
  },
  formGroup: {
    marginBottom: '15px',
    flex: 1,
  },
  formRow: {
    display: 'flex',
    gap: '15px',
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold',
    color: '#333',
  },
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    boxSizing: 'border-box',
  },
  submitButton: {
    width: '100%',
    padding: '15px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '18px',
    fontWeight: 'bold',
    marginTop: '20px',
  },
  orderSummary: {
    backgroundColor: '#fff',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    height: 'fit-content',
    position: 'sticky',
    top: '20px',
  },
  summaryItem: {
    borderBottom: '1px solid #ddd',
    padding: '15px 0',
    display: 'flex',
    justifyContent: 'space-between',
  },
  itemDetail: {
    fontSize: '14px',
    color: '#666',
    margin: '5px 0',
  },
  itemPrice: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  totalSection: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '2px solid #ddd',
    textAlign: 'right',
  },
  totalPrice: {
    color: '#4CAF50',
    fontSize: '28px',
    margin: '10px 0',
  },
  error: {
    color: '#f44336',
    padding: '10px',
    backgroundColor: '#ffebee',
    borderRadius: '4px',
    marginBottom: '15px',
  },
  successCard: {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '600px',
    margin: '100px auto',
  },
  successTitle: {
    color: '#4CAF50',
    marginBottom: '20px',
  },
};
