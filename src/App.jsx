import { useState } from "react";
import "./App.css";

const initialProducts = [
  { id: 1, name: "Premium Cement", price: 420, unit: "50 kg bag", icon: "🏗️" },
  { id: 2, name: "Red Bricks", price: 9, unit: "Per piece", icon: "🧱" },
  { id: 3, name: "TMT Steel Rods", price: 650, unit: "Per kg", icon: "🔩" },
  { id: 4, name: "River Sand", price: 65, unit: "Per cubic ft", icon: "🪨" },
  { id: 5, name: "Wood", price: 120, unit: "Per unit", icon: "🪵" },
  { id: 6, name: "Floor Tiles", price: 45, unit: "Per sq. ft.", icon: "🪟" },
];

const adminEmail = "admin@smartbuild.com";
const adminPassword = "admin123";

function App() {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);

  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [showAuth, setShowAuth] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [quantity, setQuantity] = useState("");
  const [estimate, setEstimate] = useState(null);

  const [showCheckout, setShowCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [orderedItems, setOrderedItems] = useState([]);
  const [orderedTotal, setOrderedTotal] = useState(0);

  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    house: "",
    city: "",
    state: "Tamil Nadu",
    pincode: "",
    payment: "Cash on Delivery",
  });

  // ADMIN STATES
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminForm, setAdminForm] = useState({
    email: "",
    password: "",
  });
  const [adminError, setAdminError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    unit: "",
    icon: "🏗️",
  });

  const [editingId, setEditingId] = useState(null);

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const revenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  // CART
  const addToCart = (product) => {
    setCart((previous) => {
      const existing = previous.find((item) => item.id === product.id);

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });

    alert(`${product.name} added to cart!`);
  };

  const updateQuantity = (id, amount) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // CALCULATOR
  const calculateCost = () => {
    const material = products.find(
      (item) => item.id === Number(selectedMaterial)
    );

    if (!material || !quantity || Number(quantity) <= 0) {
      alert("Select a material and enter a valid quantity.");
      return;
    }

    setEstimate({
      ...material,
      quantity: Number(quantity),
      total: material.price * Number(quantity),
    });
  };

  const addEstimateToCart = () => {
    if (!estimate) return;

    setCart((previous) => {
      const existing = previous.find((item) => item.id === estimate.id);

      if (existing) {
        return previous.map((item) =>
          item.id === estimate.id
            ? { ...item, quantity: item.quantity + estimate.quantity }
            : item
        );
      }

      return [...previous, estimate];
    });

    alert("Estimate added to cart!");
  };

  // CUSTOMER AUTH
  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleRegister = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setMessage("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setMessage("Enter a valid email.");
      return;
    }

    if (form.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (users.some((item) => item.email.toLowerCase() === form.email.toLowerCase())) {
      setMessage("Email already registered.");
      return;
    }

    const newUser = { ...form };
    setUsers([...users, newUser]);
    setUser(newUser);
    setShowAuth(false);
    setForm({ name: "", email: "", password: "" });
    setMessage("");
    alert("Registration successful!");
  };

  const handleLogin = (event) => {
    event.preventDefault();

    const found = users.find(
      (item) =>
        item.email.toLowerCase() === form.email.toLowerCase() &&
        item.password === form.password
    );

    if (!found) {
      setMessage("Invalid login. Please register first.");
      return;
    }

    setUser(found);
    setShowAuth(false);
    setForm({ name: "", email: "", password: "" });
    setMessage("");
  };

  // CHECKOUT
  const handleCheckout = () => {
    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }

    if (!user) {
      setShowAuth(true);
      return;
    }

    setAddress((previous) => ({
      ...previous,
      fullName: user.name,
    }));

    setShowCheckout(true);
    setOrderPlaced(false);

    setTimeout(() => {
      document.getElementById("checkout")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  };

  const handleAddressChange = (event) => {
    setAddress({
      ...address,
      [event.target.name]: event.target.value,
    });
  };

  const placeOrder = (event) => {
    event.preventDefault();

    if (
      !address.fullName.trim() ||
      !address.phone.trim() ||
      !address.house.trim() ||
      !address.city.trim() ||
      !address.pincode.trim()
    ) {
      alert("Please complete your delivery details.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      alert("Enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(address.pincode)) {
      alert("Enter a valid 6-digit PIN code.");
      return;
    }

    const id = "SB" + Date.now().toString().slice(-8);
    const items = [...cart];

    const newOrder = {
      id,
      customer: address.fullName,
      phone: address.phone,
      address: `${address.house}, ${address.city}, ${address.state} - ${address.pincode}`,
      payment: address.payment,
      items,
      total,
      status: "Pending",
      date: new Date().toLocaleDateString("en-IN"),
    };

    setOrders((previous) => [...previous, newOrder]);
    setOrderedItems(items);
    setOrderedTotal(total);
    setOrderId(id);
    setOrderPlaced(true);
    setCart([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ADMIN LOGIN
  const handleAdminLogin = (event) => {
    event.preventDefault();

    if (
      adminForm.email === adminEmail &&
      adminForm.password === adminPassword
    ) {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setAdminError("");
      setAdminForm({ email: "", password: "" });
      setActiveTab("overview");
    } else {
      setAdminError("Incorrect admin email or password.");
    }
  };

  const adminLogout = () => {
    setIsAdmin(false);
    setActiveTab("overview");
  };

  // ADD / EDIT PRODUCT
  const saveProduct = (event) => {
    event.preventDefault();

    if (
      !newProduct.name.trim() ||
      !newProduct.price ||
      Number(newProduct.price) <= 0 ||
      !newProduct.unit.trim()
    ) {
      alert("Enter valid product details.");
      return;
    }

    if (editingId !== null) {
      setProducts((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...newProduct,
                price: Number(newProduct.price),
              }
            : item
        )
      );

      alert("Product updated successfully!");
    } else {
      const product = {
        ...newProduct,
        id: Date.now(),
        price: Number(newProduct.price),
      };

      setProducts((previous) => [...previous, product]);
      alert("Product added successfully!");
    }

    setNewProduct({
      name: "",
      price: "",
      unit: "",
      icon: "🏗️",
    });

    setEditingId(null);
  };

  const editProduct = (product) => {
    setNewProduct({
      name: product.name,
      price: product.price,
      unit: product.unit,
      icon: product.icon,
    });

    setEditingId(product.id);
    setActiveTab("products");
  };

  const deleteProduct = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts((previous) =>
        previous.filter((item) => item.id !== id)
      );

      setCart((previous) =>
        previous.filter((item) => item.id !== id)
      );
    }
  };

  // UPDATE ORDER STATUS
  const updateOrderStatus = (id, status) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  // ADMIN DASHBOARD
  if (isAdmin) {
    return (
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <h2>Smart<span>Build</span></h2>
          <p className="admin-label">ADMIN PANEL</p>

          <button
            className={activeTab === "overview" ? "active" : ""}
            onClick={() => setActiveTab("overview")}
          >
            📊 Dashboard
          </button>

          <button
            className={activeTab === "products" ? "active" : ""}
            onClick={() => setActiveTab("products")}
          >
            🧱 Products
          </button>

          <button
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => setActiveTab("orders")}
          >
            📦 Orders
          </button>

          <button className="admin-back" onClick={adminLogout}>
            ← Exit Admin
          </button>
        </aside>

        <main className="admin-main">
          <div className="admin-topbar">
            <div>
              <p>SMARTBUILD MANAGEMENT</p>
              <h1>
                {activeTab === "overview" && "Dashboard Overview"}
                {activeTab === "products" && "Manage Products"}
                {activeTab === "orders" && "Customer Orders"}
              </h1>
            </div>

            <span>👤 Administrator</span>
          </div>

          {activeTab === "overview" && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <span>🧱</span>
                  <p>Total Products</p>
                  <h2>{products.length}</h2>
                </div>

                <div className="stat-card">
                  <span>📦</span>
                  <p>Total Orders</p>
                  <h2>{orders.length}</h2>
                </div>

                <div className="stat-card">
                  <span>💰</span>
                  <p>Total Revenue</p>
                  <h2>₹{revenue.toLocaleString("en-IN")}</h2>
                </div>

                <div className="stat-card">
                  <span>⏳</span>
                  <p>Pending Orders</p>
                  <h2>
                    {orders.filter((order) => order.status === "Pending").length}
                  </h2>
                </div>
              </div>

              <div className="admin-panel-card">
                <h2>Recent Orders</h2>

                {orders.length === 0 ? (
                  <p className="no-data">
                    No customer orders yet. Orders will appear here.
                  </p>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {[...orders].reverse().slice(0, 5).map((order) => (
                          <tr key={order.id}>
                            <td>{order.id}</td>
                            <td>{order.customer}</td>
                            <td>₹{order.total.toLocaleString("en-IN")}</td>
                            <td>
                              <span className={`status ${order.status.toLowerCase()}`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === "products" && (
            <>
              <div className="admin-panel-card">
                <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

                <form className="product-form" onSubmit={saveProduct}>
                  <input
                    placeholder="Product name"
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }
                  />

                  <input
                    type="number"
                    min="1"
                    placeholder="Price in ₹"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, price: e.target.value })
                    }
                  />

                  <input
                    placeholder="Unit (e.g. Per kg)"
                    value={newProduct.unit}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, unit: e.target.value })
                    }
                  />

                  <select
                    value={newProduct.icon}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, icon: e.target.value })
                    }
                  >
                    <option value="🏗️">🏗️ Construction</option>
                    <option value="🧱">🧱 Bricks</option>
                    <option value="🔩">🔩 Steel</option>
                    <option value="🪨">🪨 Sand</option>
                    <option value="🪵">🪵 Wood</option>
                    <option value="🪟">🪟 Tiles</option>
                  </select>

                  <button type="submit">
                    {editingId ? "Update Product" : "Add Product"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      className="cancel-edit"
                      onClick={() => {
                        setEditingId(null);
                        setNewProduct({
                          name: "",
                          price: "",
                          unit: "",
                          icon: "🏗️",
                        });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </form>
              </div>

              <div className="admin-panel-card">
                <h2>All Products ({products.length})</h2>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Unit</th>
                        <th>Price</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td>{product.icon} {product.name}</td>
                          <td>{product.unit}</td>
                          <td>₹{product.price.toLocaleString("en-IN")}</td>
                          <td>
                            <button
                              className="edit-btn"
                              onClick={() => editProduct(product)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-btn"
                              onClick={() => deleteProduct(product.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "orders" && (
            <div className="admin-panel-card">
              <h2>All Customer Orders ({orders.length})</h2>

              {orders.length === 0 ? (
                <p className="no-data">
                  No orders available yet. Place a test order from the customer
                  website to see it here.
                </p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Payment</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {[...orders].reverse().map((order) => (
                        <tr key={order.id}>
                          <td>{order.id}</td>
                          <td>
                            {order.customer}
                            <small className="table-small">{order.phone}</small>
                          </td>
                          <td>{order.items.length} products</td>
                          <td>₹{order.total.toLocaleString("en-IN")}</td>
                          <td>{order.payment}</td>
                          <td>
                            <select
                              className="status-select"
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value)
                              }
                            >
                              <option>Pending</option>
                              <option>Processing</option>
                              <option>Shipped</option>
                              <option>Delivered</option>
                              <option>Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="logo">
          Smart<span>Build</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#materials">Materials</a>
          <a href="#calculator">Calculator</a>
          <a href="#cart">Cart ({cart.length})</a>
        </nav>

        <div className="account-area">
          {user ? (
            <>
              <span className="welcome-user">
                Hi, {user.name.split(" ")[0]}!
              </span>
              <button
                className="login-btn"
                onClick={() => setUser(null)}
              >
                Logout
              </button>
            </>
          ) : (
            <button
              className="login-btn"
              onClick={() => {
                setShowAuth(true);
                setIsRegister(false);
              }}
            >
              Login / Register
            </button>
          )}

          <button
            className="admin-open-btn"
            onClick={() => setShowAdminLogin(true)}
          >
            Admin
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="hero-label">SMART CONSTRUCTION SOLUTIONS</p>
          <h1>
            Build Your Dreams
            <br />
            With <span>SmartBuild</span>
          </h1>
          <p>
            Order quality construction materials easily.
            Calculate costs and manage your building materials
            in one place.
          </p>
          <a href="#materials" className="hero-btn">
            Explore Materials →
          </a>
        </div>

        <div className="hero-icon">🏗️</div>
      </section>

      {/* MATERIALS */}
      <section className="section" id="materials">
        <div className="section-heading">
          <p>OUR PRODUCTS</p>
          <h2>Construction Materials</h2>
          <span>Find the materials you need for your project.</span>
        </div>

        <input
          className="search-box"
          placeholder="Search construction materials..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <div className="product-icon">{product.icon}</div>
              <h3>{product.name}</h3>
              <p>{product.unit}</p>
              <h2>₹{product.price.toLocaleString("en-IN")}</h2>
              <button onClick={() => addToCart(product)}>
                Add to Cart +
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* CALCULATOR */}
      <section className="calculator-section" id="calculator">
        <div className="section-heading">
          <p>SMART TOOL</p>
          <h2>Material Cost Calculator</h2>
          <span>Estimate your construction material expenses.</span>
        </div>

        <div className="calculator-card">
          <label>Select Material</label>
          <select
            value={selectedMaterial}
            onChange={(e) => {
              setSelectedMaterial(e.target.value);
              setEstimate(null);
            }}
          >
            <option value="">Choose a material</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>

          <label>Enter Quantity</label>
          <input
            type="number"
            min="1"
            placeholder="Enter quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />

          <button className="calculate-btn" onClick={calculateCost}>
            Calculate Cost
          </button>

          {estimate && (
            <div className="estimate-result">
              <h3>Estimated Cost</h3>
              <p>{estimate.name}</p>
              <p>Quantity: {estimate.quantity}</p>
              <h2>₹{estimate.total.toLocaleString("en-IN")}</h2>
              <button onClick={addEstimateToCart}>
                Add Estimate to Cart
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CART */}
      <section className="section cart-section" id="cart">
        <div className="section-heading">
          <p>YOUR SELECTION</p>
          <h2>Shopping Cart</h2>
        </div>

        <div className="cart-card">
          {cart.length === 0 ? (
            <p className="empty-cart">Your cart is empty.</p>
          ) : (
            <>
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div>
                    <h3>{item.icon} {item.name}</h3>
                    <p>₹{item.price} × {item.quantity}</p>
                  </div>

                  <div className="quantity-controls">
                    <button onClick={() => updateQuantity(item.id, -1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                  </div>

                  <strong>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}

              <div className="cart-total">
                <h2>Total Amount</h2>
                <h2>₹{total.toLocaleString("en-IN")}</h2>
              </div>

              <button className="checkout-btn" onClick={handleCheckout}>
                Proceed to Pay →
              </button>
            </>
          )}
        </div>
      </section>

      {/* CHECKOUT */}
      {showCheckout && !orderPlaced && (
        <section className="checkout-section" id="checkout">
          <div className="section-heading">
            <p>FINAL STEP</p>
            <h2>Complete Your Order</h2>
          </div>

          <div className="checkout-layout">
            <form className="delivery-card" onSubmit={placeOrder}>
              <h2>📍 Delivery Address</h2>

              <label>Full Name</label>
              <input
                name="fullName"
                value={address.fullName}
                onChange={handleAddressChange}
                required
              />

              <label>Mobile Number</label>
              <input
                name="phone"
                value={address.phone}
                onChange={handleAddressChange}
                maxLength="10"
                required
              />

              <label>House / Street Address</label>
              <textarea
                name="house"
                value={address.house}
                onChange={handleAddressChange}
                required
              />

              <label>City</label>
              <input
                name="city"
                value={address.city}
                onChange={handleAddressChange}
                required
              />

              <label>State</label>
              <input
                name="state"
                value={address.state}
                onChange={handleAddressChange}
                required
              />

              <label>PIN Code</label>
              <input
                name="pincode"
                value={address.pincode}
                onChange={handleAddressChange}
                maxLength="6"
                required
              />

              <h2 className="payment-heading">💳 Payment Method</h2>

              {["UPI", "Credit / Debit Card", "Cash on Delivery"].map((method) => (
                <label className="payment-option" key={method}>
                  <input
                    type="radio"
                    name="payment"
                    value={method}
                    checked={address.payment === method}
                    onChange={handleAddressChange}
                  />
                  {method}
                </label>
              ))}

              <button className="place-order-btn" type="submit">
                Place Order →
              </button>

              <button
                type="button"
                className="back-btn"
                onClick={() => setShowCheckout(false)}
              >
                ← Back to Cart
              </button>
            </form>

            <div className="order-summary">
              <h2>🛒 Order Summary</h2>

              {cart.map((item) => (
                <div className="summary-item" key={item.id}>
                  <span>{item.name} × {item.quantity}</span>
                  <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
                </div>
              ))}

              <div className="summary-total">
                <h3>Total Amount</h3>
                <h3>₹{total.toLocaleString("en-IN")}</h3>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ORDER CONFIRMATION */}
      {orderPlaced && (
        <section className="confirmation-section">
          <div className="confirmation-card">
            <div className="success-icon">✓</div>
            <h1>Order Placed Successfully!</h1>
            <p>Thank you for choosing SmartBuild.</p>

            <div className="order-id">
              <span>Your Order ID</span>
              <h2>{orderId}</h2>
            </div>

            {orderedItems.map((item) => (
              <div className="summary-item" key={item.id}>
                <span>{item.name} × {item.quantity}</span>
                <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
              </div>
            ))}

            <div className="summary-total">
              <h3>Total Payable</h3>
              <h3>₹{orderedTotal.toLocaleString("en-IN")}</h3>
            </div>

            <p className="delivery-info">
              Payment Method: {address.payment}
              <br />
              Delivery: {address.house}, {address.city}
            </p>

            <button
              className="checkout-btn"
              onClick={() => {
                setShowCheckout(false);
                setOrderPlaced(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Continue Shopping →
            </button>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer>
        <h2>Smart<span>Build</span></h2>
        <p>Making construction material ordering smarter and easier.</p>
        <p>© 2026 SmartBuild. All rights reserved.</p>
      </footer>

      {/* CUSTOMER LOGIN */}
      {showAuth && (
        <div className="modal-overlay" onClick={() => setShowAuth(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setShowAuth(false)}>×</button>

            <h2>{isRegister ? "Create Account" : "Welcome Back!"}</h2>

            <form onSubmit={isRegister ? handleRegister : handleLogin}>
              {isRegister && (
                <>
                  <label>Full Name</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </>
              )}

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />

              <label>Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
              />

              {message && <p className="auth-message">{message}</p>}

              <button className="auth-submit">
                {isRegister ? "Register" : "Login"}
              </button>
            </form>

            <div className="auth-switch">
              {isRegister ? "Already registered?" : "New customer?"}
              <button
                onClick={() => {
                  setIsRegister(!isRegister);
                  setMessage("");
                  setForm({ name: "", email: "", password: "" });
                }}
              >
                {isRegister ? "Login" : "Register"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN LOGIN */}
      {showAdminLogin && (
        <div className="modal-overlay" onClick={() => setShowAdminLogin(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-modal"
              onClick={() => setShowAdminLogin(false)}
            >
              ×
            </button>

            <div className="auth-icon">🔐</div>
            <h2>Admin Login</h2>
            <p>Sign in to manage SmartBuild.</p>

            <form onSubmit={handleAdminLogin}>
              <label>Admin Email</label>
              <input
                type="email"
                value={adminForm.email}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, email: e.target.value })
                }
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={adminForm.password}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, password: e.target.value })
                }
                required
              />

              {adminError && <p className="auth-message">{adminError}</p>}

              <button className="auth-submit">Login as Admin</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;