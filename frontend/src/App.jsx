
import { useEffect, useState } from 'react'
import './App.css'

const API = '/api'

function App() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [customerName, setCustomerName] = useState('')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [activeTab, setActiveTab] = useState('shop')

  useEffect(() => {
    loadProducts()
  }, [])

  async function loadProducts() {
    try {
      setLoading(true)
      const response = await fetch(`${API}/products`)
      if (!response.ok) throw new Error('Unable to load products')
      const data = await response.json()
      setProducts(data.products)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadOrders() {
    try {
      const response = await fetch(`${API}/orders`)
      if (!response.ok) throw new Error('Unable to load orders')
      const data = await response.json()
      setOrders(data.orders)
    } catch (err) {
      setError(err.message)
    }
  }

  function addToCart(product) {
    setMessage('')
    setCart(current => {
      const existing = current.find(item => item.id === product.id)

      if (existing) {
        return current.map(item =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item
        )
      }

      return [...current, { ...product, quantity: 1 }]
    })
  }

  function updateQuantity(productId, quantity) {
    if (quantity < 1) {
      setCart(current => current.filter(item => item.id !== productId))
      return
    }

    setCart(current =>
      current.map(item =>
        item.id === productId
          ? { ...item, quantity: Math.min(quantity, item.stock) }
          : item
      )
    )
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  async function checkout(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!customerName.trim() || cart.length === 0) return

    try {
      setPlacingOrder(true)

      const response = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          items: cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Order could not be placed')
      }

      setMessage(
        `Order #${data.order_id} placed successfully! Total: ₹${data.total.toLocaleString('en-IN')}`
      )
      setCart([])
      setCustomerName('')
      await loadOrders()
      setActiveTab('orders')
    } catch (err) {
      setError(err.message)
    } finally {
      setPlacingOrder(false)
    }
  }

  function openOrders() {
    setActiveTab('orders')
    loadOrders()
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setActiveTab('shop')}>
          <span className="brand-icon">M</span>
          MiniStore
        </a>

        <nav>
          <button
            className={activeTab === 'shop' ? 'nav-link active' : 'nav-link'}
            onClick={() => setActiveTab('shop')}
          >
            Shop
          </button>
          <button
            className={activeTab === 'orders' ? 'nav-link active' : 'nav-link'}
            onClick={openOrders}
          >
            My Orders
          </button>
          <button
            className="cart-button"
            onClick={() => setActiveTab('cart')}
          >
            🛒 Cart <span>{cartCount}</span>
          </button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">THE MINISTORE COLLECTION</span>
            <h1>Good products.<br />Better everyday.</h1>
            <p>Discover useful essentials for your everyday life.</p>
            <button className="primary-button" onClick={() => setActiveTab('shop')}>
              Explore products →
            </button>
          </div>
          <div className="hero-art">🛍️</div>
        </section>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        {activeTab === 'shop' && (
          <section className="section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">OUR CATALOGUE</span>
                <h2>Featured products</h2>
              </div>
              <span className="muted">{products.length} products</span>
            </div>

            {loading ? (
              <p>Loading products...</p>
            ) : (
              <div className="product-grid">
                {products.map((product, index) => (
                  <article className="product-card" key={product.id}>
                    <div className={`product-art art-${index % 4}`}>
                      {['🖱️', '⌨️', '🔌', '💻'][index % 4]}
                    </div>
                    <div className="product-info">
                      <span className="category">{product.category}</span>
                      <h3>{product.name}</h3>
                      <div className="product-bottom">
                        <div>
                          <strong>₹{product.price.toLocaleString('en-IN')}</strong>
                          <small>{product.stock} in stock</small>
                        </div>
                        <button
                          className="add-button"
                          disabled={product.stock === 0}
                          onClick={() => addToCart(product)}
                        >
                          Add +
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'cart' && (
          <section className="section">
            <h2>Your shopping cart</h2>
            {cart.length === 0 ? (
              <p className="empty">Your cart is empty. Explore our products!</p>
            ) : (
              <div className="cart-layout">
                <div className="cart-items">
                  {cart.map(item => (
                    <div className="cart-item" key={item.id}>
                      <div>
                        <h3>{item.name}</h3>
                        <p>₹{item.price.toLocaleString('en-IN')} each</p>
                      </div>
                      <div className="quantity">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                        <span>{item.quantity}</span>
                        <button
                          disabled={item.quantity >= item.stock}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >+</button>
                      </div>
                      <strong>₹{(item.price * item.quantity).toLocaleString('en-IN')}</strong>
                    </div>
                  ))}
                </div>

                <form className="checkout" onSubmit={checkout}>
                  <h3>Order summary</h3>
                  <div className="summary-row">
                    <span>Items ({cartCount})</span>
                    <strong>₹{cartTotal.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="summary-total">
                    <span>Total</span>
                    <strong>₹{cartTotal.toLocaleString('en-IN')}</strong>
                  </div>
                  <label htmlFor="customerName">Your name</label>
                  <input
                    id="customerName"
                    value={customerName}
                    onChange={event => setCustomerName(event.target.value)}
                    placeholder="Enter your name"
                    required
                  />
                  <button className="primary-button full" disabled={placingOrder}>
                    {placingOrder ? 'Placing order...' : 'Place order'}
                  </button>
                </form>
              </div>
            )}
          </section>
        )}

        {activeTab === 'orders' && (
          <section className="section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR PURCHASES</span>
                <h2>Order history</h2>
              </div>
              <button className="add-button" onClick={loadOrders}>Refresh</button>
            </div>

            {orders.length === 0 ? (
              <p className="empty">No orders yet. Your purchases will appear here.</p>
            ) : (
              <div className="order-list">
                {orders.map(order => (
                  <article className="order-card" key={order.order_id}>
                    <div className="order-heading">
                      <div>
                        <span className="category">ORDER #{order.order_id}</span>
                        <h3>{order.customer_name}</h3>
                      </div>
                      <span className="order-status">{order.status}</span>
                    </div>
                    {order.items.map((item, index) => (
                      <div className="order-line" key={index}>
                        <span>{item.product_name} × {item.quantity}</span>
                        <strong>₹{item.subtotal.toLocaleString('en-IN')}</strong>
                      </div>
                    ))}
                    <div className="summary-total">
                      <span>Order total</span>
                      <strong>₹{order.total.toLocaleString('en-IN')}</strong>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer>MiniStore · Powered by a microservices architecture</footer>
    </div>
  )
}

export default App
