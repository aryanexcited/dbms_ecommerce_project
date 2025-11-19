import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { getProducts, getCategories, addToCart, getCart } from '../../lib/api';

export default function Shop() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      console.warn('No access token found');
    }
    fetchProducts();
    fetchCategories();
    fetchCart();
  }, [selectedCategory, searchTerm]);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (token) {
        const response = await getCart();
        setCart(response.data);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory) params.append('categoryId', selectedCategory);
      if (searchTerm) params.append('search', searchTerm);
      
      const response = await getProducts({ categoryId: selectedCategory, search: searchTerm });
      setProducts(response.data);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const addToCartHandler = async (product) => {
    try {
      console.log('Adding to cart:', product.id);
      console.log('User token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await addToCart(product.id, 1);
      console.log('Cart response:', response);
      await fetchCart(); // Refresh cart after adding
      alert(`${product.name} added to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      if (error.response?.status === 401) {
        alert('Please login to add items to cart');
        router.push('/login');
      } else {
        const errorMsg = error.response?.data?.message || error.message;
        alert(`Failed to add ${product.name} to cart: ${errorMsg}`);
      }
    }
  };

  const getCartItemCount = () => {
    return cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0;
  };

  const getTotalPrice = () => {
    return cart?.items?.reduce((total, item) => total + (item.product.price * item.quantity), 0).toFixed(2) || '0.00';
  };

  const goToCheckout = () => {
    router.push('/shop/checkout');
  };

  if (loading && products.length === 0) {
    return (
      <div style={styles.container}>
        <h1>Loading...</h1>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>MSME Marketplace</h1>
        <div style={styles.headerButtons}>
          <button onClick={() => {
            const role = localStorage.getItem('userRole');
            if (role === 'MANAGER') router.push('/manager/dashboard');
            else if (role === 'STORE_OWNER') router.push('/portal/dashboard');
            else router.push('/shop');
          }} style={styles.button}>
            My Dashboard
          </button>
          <button onClick={() => {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            router.push('/');
          }} style={{...styles.button, backgroundColor: '#f44336'}}>
            Logout
          </button>
          <div 
            onClick={() => router.push('/cart')}
            style={{...styles.cartBadge, cursor: 'pointer'}}
          >
            🛒 Cart ({getCartItemCount()})
          </div>
        </div>
      </header>

      <div style={styles.searchBar}>
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={styles.select}
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div style={styles.content}>
        <div style={styles.productsSection}>
          <h2>Products</h2>
          {error && <p style={styles.error}>{error}</p>}
          <div style={styles.productsGrid}>
            {products.map(product => (
              <div key={product.id} style={styles.productCard}>
                <div style={styles.productImage}>📦</div>
                <h3 style={styles.productName}>{product.name}</h3>
                <p style={styles.productDescription}>{product.description}</p>
                <p style={styles.productPrice}>${product.price.toFixed(2)}</p>
                <p style={styles.productStore}>Store: {product.store.name}</p>
                <p style={styles.productStock}>
                  Stock: {product.inventory?.stockQuantity || 0}
                </p>
                <button
                  onClick={() => addToCartHandler(product)}
                  style={styles.addButton}
                  disabled={!product.inventory || product.inventory.stockQuantity < 1}
                >
                  {product.inventory && product.inventory.stockQuantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
                <button
                  onClick={() => router.push('/cart')}
                  style={{...styles.addButton, backgroundColor: '#2196F3', marginTop: '5px'}}
                >
                  View Cart
                </button>
              </div>
            ))}
          </div>
          {products.length === 0 && !loading && (
            <p style={styles.noProducts}>No products found</p>
          )}
        </div>

        <div style={styles.cartSection}>
          <h2>Shopping Cart</h2>
          {!cart?.items?.length ? (
            <p>Your cart is empty</p>
          ) : (
            <>
              {cart.items.slice(0, 3).map(item => (
                <div key={item.id} style={styles.cartItem}>
                  <h4>{item.product.name}</h4>
                  <p>${item.product.price.toFixed(2)}</p>
                  <p>Qty: {item.quantity}</p>
                  <p>Subtotal: ${(item.product.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
              {cart.items.length > 3 && (
                <p style={{textAlign: 'center', color: '#666'}}>...and {cart.items.length - 3} more items</p>
              )}
              <div style={styles.cartTotal}>
                <h3>Total: ${getTotalPrice()}</h3>
                <button onClick={() => router.push('/cart')} style={styles.checkoutButton}>
                  View Full Cart
                </button>
              </div>
            </>
          )}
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
  headerButtons: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  cartBadge: {
    padding: '10px 20px',
    backgroundColor: '#4CAF50',
    color: 'white',
    borderRadius: '4px',
    fontWeight: 'bold',
  },
  searchBar: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  searchInput: {
    flex: 1,
    padding: '12px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '4px',
  },
  select: {
    padding: '12px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    minWidth: '200px',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '20px',
  },
  productsSection: {
    backgroundColor: '#fff',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '20px',
    marginTop: '20px',
  },
  productCard: {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '15px',
    backgroundColor: '#fafafa',
  },
  productImage: {
    fontSize: '48px',
    textAlign: 'center',
    marginBottom: '10px',
  },
  productName: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '8px',
  },
  productDescription: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '8px',
  },
  productPrice: {
    fontSize: '20px',
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: '8px',
  },
  productStore: {
    fontSize: '12px',
    color: '#888',
  },
  productStock: {
    fontSize: '12px',
    color: '#888',
    marginBottom: '10px',
  },
  addButton: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  cartSection: {
    backgroundColor: '#fff',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    height: 'fit-content',
    position: 'sticky',
    top: '20px',
  },
  cartItem: {
    borderBottom: '1px solid #ddd',
    padding: '15px 0',
  },
  quantityControl: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    margin: '10px 0',
  },
  removeButton: {
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    padding: '5px 10px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  cartTotal: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '2px solid #ddd',
  },
  checkoutButton: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    marginTop: '10px',
  },
  button: {
    padding: '10px 20px',
    backgroundColor: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  error: {
    color: '#f44336',
    padding: '10px',
    backgroundColor: '#ffebee',
    borderRadius: '4px',
  },
  noProducts: {
    textAlign: 'center',
    padding: '40px',
    color: '#888',
  },
};
