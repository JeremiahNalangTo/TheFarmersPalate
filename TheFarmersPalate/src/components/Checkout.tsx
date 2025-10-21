import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CreditCard, Wallet, ArrowLeft, Check, Scan } from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Product {
  id: string;
  title: string;
  price: number;
  image: string;
  sellerName: string;
  stock: number;
}

interface CheckoutProps {
  product: Product;
  quantity: number;
  accessToken: string;
  onBack: () => void;
  onSuccess: () => void;
}

export function Checkout({ product, quantity, accessToken, onBack, onSuccess }: CheckoutProps) {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online' | null>(null);
  const [showQR, setShowQR] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [qrData, setQrData] = useState('');

  const totalPrice = product.price * quantity;

  // Generate unique QR code data when "Pay Online" is selected
  useEffect(() => {
    if (paymentMethod === 'online' && !qrData) {
      const uniqueId = `TFP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const paymentData = {
        merchantId: 'FARMERS_PALATE_001',
        orderId: uniqueId,
        amount: totalPrice.toFixed(2),
        currency: 'USD',
        productName: product.title,
        timestamp: new Date().toISOString(),
      };
      setQrData(JSON.stringify(paymentData));
    }
  }, [paymentMethod, qrData, totalPrice, product.title]);

  const handleProceedToPayment = () => {
    if (paymentMethod === 'cash') {
      // For cash payment, process order immediately
      processOrder();
    } else if (paymentMethod === 'online') {
      // For online payment, show QR code
      setShowQR(true);
    }
  };

  const handleQRScan = () => {
    // Simulate QR code scan confirmation
    setPaymentConfirmed(true);
    setTimeout(() => {
      processOrder();
    }, 1500);
  };

  const processOrder = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0ee4fe7d/orders`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            productId: product.id,
            quantity,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('✅ ===== ORDER CREATED =====');
        console.log('Order details:', data.order);
        console.log('Product ID:', product.id);
        console.log('Quantity purchased:', quantity);
        
        if (data.updatedProduct) {
          console.log('📦 BACKEND CONFIRMED UPDATE:');
          console.log('  - New Stock:', data.updatedProduct.stock);
          console.log('  - New Sold Count:', data.updatedProduct.soldCount);
          console.log('  - New Status:', data.updatedProduct.status);
        }
        
        console.log('🔄 Frontend will now refresh to fetch updated data');
        console.log('===========================');
        
        if (data.emailSent) {
          alert('Purchase successful! Check your email for order confirmation.');
        } else {
          alert('Purchase successful! Note: Email confirmation could not be sent. Please check Supabase logs for details.');
        }
        onSuccess();
      } else {
        const data = await response.json();
        console.error('❌ Purchase failed:', data.error);
        alert(data.error || 'Purchase failed');
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('Error making purchase:', error);
      alert('An error occurred during purchase');
      setIsProcessing(false);
    }
  };

  if (paymentConfirmed && isProcessing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4 animate-pulse">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl text-gray-900 mb-2">Processing Payment...</h2>
          <p className="text-gray-600">Please wait while we confirm your order</p>
          <div className="mt-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  if (showQR && !paymentConfirmed) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setShowQR(false)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Payment Method</span>
          </button>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Scan className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-2xl text-gray-900 mb-2">Scan to Pay</h2>
              <p className="text-gray-600 mb-6">Use your mobile banking app to scan this QR code</p>

              {/* QR Code */}
              <div className="flex justify-center mb-6">
                <div className="bg-white p-6 rounded-lg border-4 border-gray-200 shadow-inner">
                  <QRCodeSVG
                    value={qrData}
                    size={256}
                    level="H"
                    includeMargin={true}
                  />
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Product:</span>
                    <span className="text-gray-900">{product.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantity:</span>
                    <span className="text-gray-900">{quantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price per item:</span>
                    <span className="text-gray-900">${product.price.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-gray-300 pt-3 flex justify-between">
                    <span className="text-gray-900">Total Amount:</span>
                    <span className="text-gray-900">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Simulate Scan Button (For Demo) */}
              <button
                onClick={handleQRScan}
                className="w-full py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Scan className="h-5 w-5" />
                <span>Simulate QR Scan (Demo)</span>
              </button>

              <p className="text-xs text-gray-500 mt-4">
                In production, payment would be confirmed automatically after scanning with your banking app
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Product</span>
        </button>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
            <h1 className="text-3xl text-white">Checkout</h1>
            <p className="text-blue-100 mt-1">Complete your purchase</p>
          </div>

          <div className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Order Summary */}
              <div>
                <h2 className="text-xl text-gray-900 mb-4">Order Summary</h2>
                <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                  <div className="flex space-x-4">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.title}
                      className="w-20 h-20 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h3 className="text-gray-900">{product.title}</h3>
                      <p className="text-sm text-gray-600">Seller: {product.sellerName}</p>
                      <p className="text-sm text-gray-600 mt-1">${product.price.toFixed(2)} × {quantity}</p>
                    </div>
                  </div>

                  <div className="border-t border-gray-300 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="text-gray-900">${totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Processing Fee:</span>
                      <span className="text-gray-900">$0.00</span>
                    </div>
                    <div className="border-t border-gray-300 pt-2 flex justify-between">
                      <span className="text-gray-900">Total:</span>
                      <span className="text-2xl text-blue-600">${totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800">
                    <strong>Pickup Information:</strong> You have 1 week from the order date to claim your items. Please bring your order confirmation.
                  </p>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div>
                <h2 className="text-xl text-gray-900 mb-4">Payment Method</h2>
                <div className="space-y-4">
                  {/* Cash Payment Option */}
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`w-full p-6 rounded-lg border-2 transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${
                        paymentMethod === 'cash' ? 'border-blue-600' : 'border-gray-300'
                      }`}>
                        {paymentMethod === 'cash' && (
                          <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex items-center space-x-2">
                          <Wallet className="h-5 w-5 text-gray-700" />
                          <span className="text-gray-900">Cash on Pickup</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-2">
                          Pay with cash when you pick up your order. Please bring exact change if possible.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Online Payment Option */}
                  <button
                    onClick={() => setPaymentMethod('online')}
                    className={`w-full p-6 rounded-lg border-2 transition-all ${
                      paymentMethod === 'online'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${
                        paymentMethod === 'online' ? 'border-blue-600' : 'border-gray-300'
                      }`}>
                        {paymentMethod === 'online' && (
                          <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex items-center space-x-2">
                          <CreditCard className="h-5 w-5 text-gray-700" />
                          <span className="text-gray-900">Pay Online</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-2">
                          Pay securely online using QR code. Instant confirmation after payment.
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Proceed Button */}
                <button
                  onClick={handleProceedToPayment}
                  disabled={!paymentMethod}
                  className="w-full mt-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {paymentMethod === 'cash' ? 'Complete Order' : paymentMethod === 'online' ? 'Proceed to Payment' : 'Select Payment Method'}
                </button>

                <p className="text-xs text-gray-500 text-center mt-4">
                  By completing this purchase, you agree to our terms and conditions
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
