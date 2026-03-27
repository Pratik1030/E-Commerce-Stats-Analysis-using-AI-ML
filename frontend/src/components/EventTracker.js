import React, { useState } from 'react';
import { trackAddToCart, trackRemoveFromCart, trackPurchase } from '../services/api';
import { useNotifications } from '../hooks/useNotifications';
import { 
  ShoppingCartIcon, 
  TrashIcon, 
  CreditCardIcon,
  PlusIcon,
  MinusIcon 
} from '@heroicons/react/24/outline';

const EventTracker = () => {
  const { addNotification } = useNotifications();
  const [activeForm, setActiveForm] = useState('cart');
  const [loading, setLoading] = useState(false);

  // Form states with default values for testing
  const [cartForm, setCartForm] = useState({
    userId: 'test_user_001',
    productId: 'test_product_001',
    productName: 'Test Product',
    price: '99.99',
    quantity: 1
  });

  const [purchaseForm, setPurchaseForm] = useState({
    userId: '',
    orderId: '',
    totalAmount: '',
    items: [
      {
        productId: '',
        productName: '',
        price: '',
        quantity: 1
      }
    ]
  });

  // Sample products for quick selection
  const sampleProducts = [
    { id: 'prod_laptop_001', name: 'MacBook Pro 16-inch', price: 2399.00 },
    { id: 'prod_phone_001', name: 'iPhone 15 Pro', price: 1199.00 },
    { id: 'prod_headphones_001', name: 'Sony WH-1000XM5', price: 399.00 },
    { id: 'prod_mouse_001', name: 'Logitech MX Master 3', price: 99.99 },
    { id: 'prod_keyboard_001', name: 'Logitech MX Keys', price: 109.99 },
  ];

  const handleCartFormSubmit = async (e, eventType) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate form data
      if (!cartForm.userId || !cartForm.productId || !cartForm.productName || !cartForm.price) {
        throw new Error('Please fill in all required fields');
      }

      // Convert string values to correct types before sending
      const formattedCartData = {
        ...cartForm,
        price: parseFloat(cartForm.price),
        quantity: parseInt(cartForm.quantity)
      };
      
      console.log('Submitting cart form:', { eventType, originalForm: cartForm, formattedData: formattedCartData });
      
      let response;
      if (eventType === 'add') {
        response = await trackAddToCart(formattedCartData);
        console.log('Cart addition response:', response);
        addNotification({
          type: 'success',
          title: 'Cart Addition Tracked',
          message: `${cartForm.productName} added to cart for user ${cartForm.userId}`,
          icon: 'cart-add'
        });
      } else {
        response = await trackRemoveFromCart(formattedCartData);
        console.log('Cart removal response:', response);
        addNotification({
          type: 'warning',
          title: '🚨 Cart Abandonment Alert!',
          message: `${cartForm.productName} removed from cart by user ${cartForm.userId}`,
          icon: 'cart-remove',
          alert: true
        });
      }

      console.log('Event tracked successfully:', response);
    } catch (error) {
      console.error('Cart form submission error:', error);
      addNotification({
        type: 'error',
        title: 'Event Tracking Failed',
        message: error.response?.data?.message || error.message || 'Unknown error occurred',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate form data
      if (!purchaseForm.userId || !purchaseForm.orderId || !purchaseForm.totalAmount) {
        throw new Error('Please fill in all required fields');
      }

      // Convert string values to correct types before sending
      const formattedPurchaseData = {
        ...purchaseForm,
        totalAmount: parseFloat(purchaseForm.totalAmount),
        items: purchaseForm.items.map(item => ({
          ...item,
          price: parseFloat(item.price),
          quantity: parseInt(item.quantity)
        }))
      };
      
      console.log('Submitting purchase form:', { originalForm: purchaseForm, formattedData: formattedPurchaseData });
      const response = await trackPurchase(formattedPurchaseData);
      console.log('Purchase response:', response);
      
      addNotification({
        type: 'success',
        title: '💰 Purchase Completed!',
        message: `Order ${purchaseForm.orderId} - $${purchaseForm.totalAmount} by user ${purchaseForm.userId}`,
        icon: 'purchase'
      });

      console.log('Purchase tracked successfully:', response);
    } catch (error) {
      console.error('Purchase form submission error:', error);
      addNotification({
        type: 'error',
        title: 'Purchase Tracking Failed',
        message: error.response?.data?.message || error.message || 'Unknown error occurred',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fillSampleProduct = (product) => {
    if (activeForm === 'cart') {
      setCartForm({
        ...cartForm,
        productId: product.id,
        productName: product.name,
        price: product.price.toString() // Keep as string for form input, will convert before API call
      });
    } else if (activeForm === 'purchase') {
      fillSamplePurchase(product);
    }
  };

  const fillSamplePurchase = (product) => {
    const quantity = 1; // Default quantity
    
    // Check if product is already in the items list
    const existingItemIndex = purchaseForm.items.findIndex(
      item => item.productId === product.id
    );
    
    let updatedItems;
    if (existingItemIndex >= 0) {
      // If product already exists, increase quantity
      updatedItems = purchaseForm.items.map((item, index) => 
        index === existingItemIndex 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      // If it's a new product, add it to the list
      // Remove any empty items first
      const nonEmptyItems = purchaseForm.items.filter(
        item => item.productId && item.productName
      );
      
      updatedItems = [...nonEmptyItems, {
        productId: product.id,
        productName: product.name,
        price: product.price.toString(),
        quantity: quantity
      }];
    }
    
    // Calculate total amount based on all items
    const calculatedTotal = updatedItems.reduce((total, item) => {
      return total + (parseFloat(item.price) * item.quantity);
    }, 0);
    
    setPurchaseForm({
      ...purchaseForm,
      items: updatedItems,
      totalAmount: calculatedTotal.toFixed(2)
    });
  };

  const addPurchaseItem = () => {
    setPurchaseForm({
      ...purchaseForm,
      items: [...purchaseForm.items, {
        productId: '',
        productName: '',
        price: '',
        quantity: 1
      }]
    });
  };

  const removePurchaseItem = (index) => {
    setPurchaseForm({
      ...purchaseForm,
      items: purchaseForm.items.filter((_, i) => i !== index)
    });
  };

  const updatePurchaseItem = (index, field, value) => {
    const updatedItems = purchaseForm.items.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    );
    setPurchaseForm({ ...purchaseForm, items: updatedItems });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Event Tracker</h1>
        <p className="mt-2 text-gray-600">
          Send events to the analytics API and see real-time notifications
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveForm('cart')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeForm === 'cart'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <ShoppingCartIcon className="w-5 h-5 inline mr-2" />
            Cart Events
          </button>
          <button
            onClick={() => setActiveForm('purchase')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeForm === 'purchase'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <CreditCardIcon className="w-5 h-5 inline mr-2" />
            Purchase Events
          </button>
        </nav>
      </div>

      {/* Quick Sample Products */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Fill Sample Products
          {activeForm === 'cart' && <span className="text-sm font-normal text-gray-600 ml-2">(Fill cart form)</span>}
          {activeForm === 'purchase' && <span className="text-sm font-normal text-gray-600 ml-2">(Generate sample purchase)</span>}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {sampleProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => fillSampleProduct(product)}
              className="text-left p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-blue-200 hover:border-blue-400"
            >
              <div className="font-medium text-sm text-gray-900">{product.name}</div>
              <div className="text-blue-600 font-semibold">${product.price}</div>
              {activeForm === 'purchase' && (
                <div className="text-xs text-gray-500 mt-1">Click to generate order</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Cart Events Form */}
      {activeForm === 'cart' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Add to Cart Event</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">User ID</label>
                <input
                  type="text"
                  value={cartForm.userId}
                  onChange={(e) => setCartForm({...cartForm, userId: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="user_001"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Product ID</label>
                <input
                  type="text"
                  value={cartForm.productId}
                  onChange={(e) => setCartForm({...cartForm, productId: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="prod_laptop_001"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Product Name</label>
                <input
                  type="text"
                  value={cartForm.productName}
                  onChange={(e) => setCartForm({...cartForm, productName: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="MacBook Pro 16-inch"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={cartForm.price}
                    onChange={(e) => setCartForm({...cartForm, price: e.target.value})}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="99.99"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={cartForm.quantity}
                    onChange={(e) => setCartForm({...cartForm, quantity: parseInt(e.target.value)})}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-4 mt-6">
              <button
                type="submit"
                onClick={(e) => handleCartFormSubmit(e, 'add')}
                disabled={loading}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
              >
                <ShoppingCartIcon className="w-5 h-5 mr-2" />
                {loading ? 'Tracking...' : 'Add to Cart'}
              </button>
              
              <button
                type="submit"
                onClick={(e) => handleCartFormSubmit(e, 'remove')}
                disabled={loading}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center"
              >
                <TrashIcon className="w-5 h-5 mr-2" />
                {loading ? 'Tracking...' : 'Remove from Cart'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Purchase Events Form */}
      {activeForm === 'purchase' && (
        <form onSubmit={handlePurchaseSubmit} className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Purchase Event</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">User ID</label>
              <input
                type="text"
                value={purchaseForm.userId}
                onChange={(e) => setPurchaseForm({...purchaseForm, userId: e.target.value})}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="user_001"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Order ID</label>
              <input
                type="text"
                value={purchaseForm.orderId}
                onChange={(e) => setPurchaseForm({...purchaseForm, orderId: e.target.value})}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="ORD-2025-001"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Total Amount</label>
              <input
                type="number"
                step="0.01"
                value={purchaseForm.totalAmount}
                onChange={(e) => setPurchaseForm({...purchaseForm, totalAmount: e.target.value})}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="199.99"
                required
              />
            </div>
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-md font-semibold text-gray-900">Order Items</h4>
              <button
                type="button"
                onClick={addPurchaseItem}
                className="bg-blue-600 text-white py-1 px-3 rounded-md hover:bg-blue-700 flex items-center"
              >
                <PlusIcon className="w-4 h-4 mr-1" />
                Add Item
              </button>
            </div>

            {purchaseForm.items.map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4 p-4 border border-gray-200 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Product ID</label>
                  <input
                    type="text"
                    value={item.productId}
                    onChange={(e) => updatePurchaseItem(index, 'productId', e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="prod_001"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Product Name</label>
                  <input
                    type="text"
                    value={item.productName}
                    onChange={(e) => updatePurchaseItem(index, 'productName', e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="Product Name"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={item.price}
                    onChange={(e) => updatePurchaseItem(index, 'price', e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="99.99"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updatePurchaseItem(index, 'quantity', parseInt(e.target.value))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
                    required
                  />
                </div>
                
                <div className="flex items-end">
                  {purchaseForm.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePurchaseItem(index)}
                      className="bg-red-600 text-white py-2 px-3 rounded-md hover:bg-red-700 flex items-center"
                    >
                      <MinusIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
          >
            <CreditCardIcon className="w-5 h-5 mr-2" />
            {loading ? 'Processing Purchase...' : 'Track Purchase'}
          </button>
        </form>
      )}
    </div>
  );
};

export default EventTracker;
