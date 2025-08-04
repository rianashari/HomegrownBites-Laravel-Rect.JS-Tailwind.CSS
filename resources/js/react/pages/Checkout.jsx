import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

const Checkout = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuth ? useAuth() : { user: null, setUser: () => {} };
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [shippingInfo, setShippingInfo] = useState({
    full_name: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'Indonesia',
    phone_number: '',
    email: '',
    password: '',
    password_confirmation: ''
  });
  const [saveAddress, setSaveAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({
    postal_code: '',
    phone_number: ''
  });

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const { data } = await axios.get('/api/addresses');
        setAddresses(data);
      } catch (error) {
        console.error('Failed to fetch addresses', error);
      }
    };
    fetchAddresses();
  }, []);

  const handleAddressChange = (e) => {
    const addressId = e.target.value;
    setSelectedAddress(addressId);
    
    // Reset validation errors ketika memilih alamat
    setValidationErrors({
      postal_code: '',
      phone_number: ''
    });
    
    if (addressId) {
      const address = addresses.find((a) => a.id === parseInt(addressId));
      setShippingInfo({
        full_name: address.name,
        address: address.address,
        city: address.city,
        state: address.state || '',
        postal_code: address.postal_code,
        country: address.country || 'Indonesia',
        phone_number: address.phone_number || '',
        email: user ? user.email : '',
        password: '',
        password_confirmation: ''
      });
    } else {
      setShippingInfo({
        full_name: '',
        address: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'Indonesia',
        phone_number: '',
        email: '',
        password: '',
        password_confirmation: ''
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Validasi untuk postal_code dan phone_number - hanya angka
    if (name === 'postal_code' || name === 'phone_number') {
      // Cek apakah value hanya berisi angka
      const isNumeric = /^\d*$/.test(value);
      
      if (!isNumeric && value !== '') {
        // Jika bukan angka, tampilkan error dan jangan update value
        setValidationErrors(prev => ({
          ...prev,
          [name]: `${name === 'postal_code' ? 'Kode pos' : 'Nomor telepon'} hanya boleh berisi angka`
        }));
        return;
      } else {
        // Jika valid, hapus error message
        setValidationErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
    
    setShippingInfo((prevInfo) => ({ ...prevInfo, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Cek apakah ada error validasi
    if (validationErrors.postal_code || validationErrors.phone_number) {
      setError("Mohon perbaiki error validasi sebelum melanjutkan.");
      return;
    }
    
    try {
      let currentUser = user;
      // If not authenticated, register the user first
      if (!currentUser) {
        if (!shippingInfo.email || !shippingInfo.password || !shippingInfo.password_confirmation) {
          setError("Please provide email and password to create an account.");
          return;
        }
        const registerResponse = await axios.post("/api/register", {
          firstName: shippingInfo.full_name.split(" ")[0] || shippingInfo.full_name,
          lastName: shippingInfo.full_name.split(" ").slice(1).join(" "),
          email: shippingInfo.email,
          password: shippingInfo.password,
          password_confirmation: shippingInfo.password_confirmation
        });
        if (registerResponse.data && registerResponse.data.user) {
          currentUser = registerResponse.data.user;
          if (setUser) setUser(currentUser);
        } else {
          setError("Registration failed.");
          return;
        }
      }
      const items = cartItems.map(item => ({
        product_id: item.product?.id || item.product_id,
        name: item.product?.name || item.name,
        quantity: item.quantity,
        price: item.product?.price || item.price
      }));
      const response = await axios.post("/api/orders", {
        shipping_address: shippingInfo,
        payment_method: paymentMethod,
        items,
      });
      const order = response.data;
      if (saveAddress && !selectedAddress) {
        await axios.post("/api/addresses", {
          ...shippingInfo,
          name: shippingInfo.full_name,
        });
      }
      clearCart();
      navigate(`/payment-confirmation?order_number=${order.order_number}`);
    } catch (error) {
      console.error("Failed to place order", error);
      setError("Failed to place order. Please try again.");
    }
  };

  const { cart, clearCart } = useCart();
  const cartItems = cart?.items || [];
  const subtotal = cartItems.reduce((sum, item) => sum + ((item.product?.price || item.price || 0) * item.quantity), 0);
  const shippingCost = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + shippingCost;

  return (
    <div className="container mx-auto mt-10">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Shipping Information</h2>
            {addresses.length > 0 && (
              <div className="mb-4">
                <label htmlFor="saved_address" className="block text-sm font-medium text-gray-700">Use a saved address</label>
                <select id="saved_address" name="saved_address" value={selectedAddress} onChange={handleAddressChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                  <option value="">Enter a new address</option>
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>{address.name} - {address.address}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="mb-4">
              <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">Full Name</label>
              <input type="text" id="full_name" name="full_name" value={shippingInfo.full_name} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" required />
            </div>
            <div className="mb-4">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">Address</label>
              <input type="text" id="address" name="address" value={shippingInfo.address} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" required />
            </div>
            <div className="mb-4">
              <label htmlFor="city" className="block text-sm font-medium text-gray-700">City</label>
              <input type="text" id="city" name="city" value={shippingInfo.city} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" required />
            </div>
            <div className="mb-4">
              <label htmlFor="postal_code" className="block text-sm font-medium text-gray-700">Postal Code</label>
              <input 
                type="text" 
                id="postal_code" 
                name="postal_code" 
                value={shippingInfo.postal_code} 
                onChange={handleInputChange} 
                className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 sm:text-sm ${
                  validationErrors.postal_code 
                    ? 'border-red-300 focus:border-red-500' 
                    : 'border-gray-300 focus:border-indigo-500'
                }`}
                required 
              />
              {validationErrors.postal_code && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.postal_code}</p>
              )}
            </div>
            <div className="mb-4">
              <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input 
                type="text" 
                id="phone_number" 
                name="phone_number" 
                value={shippingInfo.phone_number} 
                onChange={handleInputChange} 
                className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 sm:text-sm ${
                  validationErrors.phone_number 
                    ? 'border-red-300 focus:border-red-500' 
                    : 'border-gray-300 focus:border-indigo-500'
                }`}
                required 
              />
              {validationErrors.phone_number && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.phone_number}</p>
              )}
            </div>
            {!user && (
              <>
                <div className="mb-4">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                  <input type="email" id="email" name="email" value={shippingInfo.email} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" required />
                </div>
                <div className="mb-4">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                  <input type="password" id="password" name="password" value={shippingInfo.password} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" required />
                </div>
                <div className="mb-4">
                  <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">Confirm Password</label>
                  <input type="password" id="password_confirmation" name="password_confirmation" value={shippingInfo.password_confirmation} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" required />
                </div>
              </>
            )}
            {!selectedAddress && (
              <div className="mb-4">
                <label className="flex items-center">
                  <input type="checkbox" checked={saveAddress} onChange={() => setSaveAddress(!saveAddress)} className="form-checkbox h-5 w-5 text-indigo-600" />
                  <span className="ml-3 text-lg">Do you want to save this address to your address list?</span>
                </label>
              </div>
            )}
          </div>
          <div>
            {/* Payment Preview Section */}
            <div className="mb-6 p-4 border rounded-lg bg-gray-50">
              <h3 className="text-lg font-semibold mb-2">Payment Preview</h3>
              <ul className="mb-2">
                {cartItems.map((item, idx) => (
                  <li key={idx} className="flex justify-between text-sm">
                    <span>{item.product?.name || item.name}</span>
                    <span>x{item.quantity}</span>
                    <span>Rp{((item.product?.price || item.price || 0) * item.quantity).toLocaleString('id-ID')}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between font-semibold">
                <span>Subtotal</span>
                <span>Rp{subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : `Rp${shippingCost.toLocaleString('id-ID')}`}</span>
              </div>
              <div className="flex justify-between text-lg font-bold mt-2">
                <span>Total</span>
                <span>Rp{total.toLocaleString('id-ID')}</span>
              </div>
            </div>
            <h2 className="text-2xl font-semibold mb-4">Payment Method</h2>
            <div className="flex flex-col space-y-4">
              <label className="flex items-center">
                <input type="radio" name="paymentMethod" value="bank_transfer" checked={paymentMethod === 'bank_transfer'} onChange={() => setPaymentMethod('bank_transfer')} className="form-radio h-5 w-5 text-indigo-600" />
                <span className="ml-3 text-lg">Bank Transfer</span>
              </label>
              <label className="flex items-center">
                <input type="radio" name="paymentMethod" value="qris" checked={paymentMethod === 'qris'} onChange={() => setPaymentMethod('qris')} className="form-radio h-5 w-5 text-indigo-600" />
                <span className="ml-3 text-lg">QRIS</span>
              </label>
            </div>
            {paymentMethod === 'bank_transfer' && (
              <div className="mt-6 p-4 border rounded-lg">
                <h3 className="text-lg font-semibold">Bank Transfer Details</h3>
                <p>Bank Name: Dummy Bank</p>
                <p>Account Number: 123-456-7890</p>
                <p>Account Name: HomegrownBites</p>
              </div>
            )}
            {paymentMethod === 'qris' && (
              <div className="mt-6 p-4 border rounded-lg">
                <h3 className="text-lg font-semibold">Scan QRIS Code</h3>
                <img src="/images/dummy-qris.png" alt="QRIS Code" className="w-48 h-48 mx-auto" />
              </div>
            )}
          </div>
        </div>
        {error && <div className="text-red-600 mt-4">{error}</div>}
        <div className="mt-8">
          <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-green-700">Place Order</button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;