import { useState, useEffect } from 'react';
import { supabase } from './utils/supabase/client';
import { projectId } from './utils/supabase/info';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { ProductList } from './components/ProductList';
import { ProductDetails } from './components/ProductDetails';
import { Checkout } from './components/Checkout';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AboutUs } from './components/AboutUs';
import { ProfileSettings } from './components/ProfileSettings';
import { ShoppingCart, User, LogOut, Home, Package, Info, Settings } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'login' | 'register' | 'dashboard' | 'admin' | 'about' | 'product-details' | 'checkout'>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [checkoutData, setCheckoutData] = useState<{ product: any; quantity: number } | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showProfileSettings, setShowProfileSettings] = useState(false);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (session?.access_token) {
        setAccessToken(session.access_token);
        await fetchUserData(session.access_token);
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserData = async (token: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0ee4fe7d/user`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        if (data.user.role === 'admin') {
          setCurrentView('admin');
        } else {
          setCurrentView('home');
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleLoginSuccess = async (token: string) => {
    setAccessToken(token);
    await fetchUserData(token);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setAccessToken(null);
      setUser(null);
      setCurrentView('home');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleViewProductDetails = (productId: string) => {
    setSelectedProductId(productId);
    setCurrentView('product-details');
  };

  const handleCheckout = (product: any, quantity: number) => {
    setCheckoutData({ product, quantity });
    setCurrentView('checkout');
  };

  const handleCheckoutSuccess = () => {
    setCheckoutData(null);
    setRefreshKey(prev => prev + 1); // Force refresh of product list
    setCurrentView('home');
  };

  const handleProfileUpdate = async () => {
    // Refresh user data after profile update
    if (accessToken) {
      await fetchUserData(accessToken);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <button
                onClick={() => setCurrentView('home')}
                className="flex items-center space-x-2 hover:text-blue-600 transition-colors"
              >
                <ShoppingCart className="h-6 w-6" />
                <span className="text-xl">MarketPlace</span>
              </button>
              
              {user && (
                <div className="hidden md:flex space-x-4">
                  <button
                    onClick={() => setCurrentView('home')}
                    className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                  >
                    <Home className="h-4 w-4" />
                    <span>Browse</span>
                  </button>
                  {user.role === 'user' && (
                    <button
                      onClick={() => setCurrentView('dashboard')}
                      className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                    >
                      <Package className="h-4 w-4" />
                      <span>My Dashboard</span>
                    </button>
                  )}
                  {user.role === 'admin' && (
                    <button
                      onClick={() => setCurrentView('admin')}
                      className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                    >
                      <User className="h-4 w-4" />
                      <span>Admin Panel</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <div className="flex items-center space-x-2">
                    <User className="h-5 w-5 text-gray-600" />
                    <span className="text-sm text-gray-700">
                      {user.name} {user.role === 'admin' && '(Admin)'}
                    </span>
                  </div>
                  <button
                    onClick={() => setShowProfileSettings(true)}
                    className="flex items-center space-x-1 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentView('about')}
                    className="flex items-center space-x-1 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <Info className="h-4 w-4" />
                    <span>About Us</span>
                  </button>
                  <button
                    onClick={() => setCurrentView('login')}
                    className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setCurrentView('register')}
                    className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
                  >
                    Register
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {currentView === 'home' && (
          <ProductList 
            key={refreshKey}
            accessToken={accessToken} 
            user={user}
            onLoginRequired={() => setCurrentView('login')}
            onViewDetails={handleViewProductDetails}
          />
        )}
        {currentView === 'product-details' && selectedProductId && (
          <ProductDetails
            key={`${selectedProductId}-${refreshKey}`}
            productId={selectedProductId}
            accessToken={accessToken}
            user={user}
            onBack={() => setCurrentView('home')}
            onLoginRequired={() => setCurrentView('login')}
            onCheckout={handleCheckout}
          />
        )}
        {currentView === 'checkout' && checkoutData && accessToken && (
          <Checkout
            product={checkoutData.product}
            quantity={checkoutData.quantity}
            accessToken={accessToken}
            onBack={() => setCurrentView('product-details')}
            onSuccess={handleCheckoutSuccess}
          />
        )}
        {currentView === 'login' && (
          <Login
            onSuccess={handleLoginSuccess}
            onRegisterClick={() => setCurrentView('register')}
          />
        )}
        {currentView === 'register' && (
          <Register
            onSuccess={() => setCurrentView('login')}
            onLoginClick={() => setCurrentView('login')}
          />
        )}
        {currentView === 'dashboard' && user && user.role === 'user' && (
          <UserDashboard
            accessToken={accessToken!}
            user={user}
          />
        )}
        {currentView === 'admin' && user && user.role === 'admin' && (
          <AdminDashboard
            accessToken={accessToken!}
            user={user}
          />
        )}
        {currentView === 'about' && (
          <AboutUs />
        )}
      </main>

      {/* Profile Settings Modal */}
      {showProfileSettings && user && accessToken && (
        <ProfileSettings
          accessToken={accessToken}
          user={user}
          onClose={() => setShowProfileSettings(false)}
          onUpdate={handleProfileUpdate}
        />
      )}
    </div>
  );
}
