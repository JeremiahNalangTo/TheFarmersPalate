import { useState, useEffect } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Star, ChevronLeft, MapPin, ShieldCheck, Package, Minus, Plus, ShoppingCart, Heart } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  category: string;
  sellerId: string;
  sellerName: string;
  sellerAddress?: string;
  status: string;
  stock: number;
  soldCount: number;
  favoriteCount: number;
}

interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ProductDetailsProps {
  productId: string;
  accessToken: string | null;
  user: any;
  onBack: () => void;
  onLoginRequired: () => void;
  onCheckout: (product: Product, quantity: number) => void;
}

export function ProductDetails({ productId, accessToken, user, onBack, onLoginRequired, onCheckout }: ProductDetailsProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);

  useEffect(() => {
    fetchProductDetails();
    fetchReviews();
    if (accessToken) {
      fetchUserFavorites();
    }
  }, [productId]);

  const fetchProductDetails = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0ee4fe7d/products/${productId}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('🔄 Product details refreshed:', {
          stock: data.product.stock,
          soldCount: data.product.soldCount,
          status: data.product.status
        });
        setProduct(data.product);
        setFavoriteCount(data.product.favoriteCount || 0);
      }
    } catch (error) {
      console.error('Error fetching product details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserFavorites = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0ee4fe7d/favorites`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setIsFavorited(data.favorites.includes(productId));
      }
    } catch (error) {
      console.error('Error fetching user favorites:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!accessToken) {
      onLoginRequired();
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0ee4fe7d/products/${productId}/favorite`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setIsFavorited(data.isFavorited);
        setFavoriteCount(data.favoriteCount);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0ee4fe7d/products/${productId}/reviews`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handlePurchase = () => {
    if (!accessToken) {
      onLoginRequired();
      return;
    }

    if (!product) {
      return;
    }

    // Navigate to checkout page
    onCheckout(product, quantity);
  };

  const handleSubmitReview = async () => {
    if (!accessToken) {
      onLoginRequired();
      return;
    }

    if (!newReview.comment.trim()) {
      alert('Please write a review comment');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0ee4fe7d/products/${productId}/reviews`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            rating: newReview.rating,
            comment: newReview.comment,
          }),
        }
      );

      if (response.ok) {
        alert('Review submitted successfully!');
        setNewReview({ rating: 5, comment: '' });
        fetchReviews();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('An error occurred while submitting review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-center text-gray-600">Product not found</p>
      </div>
    );
  }

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const productImages = [product.image, product.image, product.image]; // You can expand this later

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ChevronLeft className="h-5 w-5" />
        <span>Back to Products</span>
      </button>

      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-blue-600 mb-6">
        <span className="hover:underline cursor-pointer">Shopee</span>
        <span className="text-gray-400">&gt;</span>
        <span className="hover:underline cursor-pointer">{product.category}</span>
        <span className="text-gray-400">&gt;</span>
        <span className="text-gray-600">{product.title}</span>
      </div>

      {/* Product Details Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Product Images */}
          <div>
            <div className="mb-4 bg-gray-100 rounded-lg overflow-hidden">
              <ImageWithFallback
                src={productImages[selectedImage]}
                alt={product.title}
                className="w-full h-96 object-contain"
              />
            </div>
            <div className="grid grid-cols-5 gap-2">
              {productImages.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`border-2 rounded-lg overflow-hidden ${
                    selectedImage === index ? 'border-blue-600' : 'border-gray-200'
                  }`}
                >
                  <ImageWithFallback
                    src={img}
                    alt={`Product ${index + 1}`}
                    className="w-full h-20 object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Share and Favorite */}
            <div className="flex items-center space-x-4 mt-4">
              <span className="text-sm text-gray-600">Share:</span>
              <button 
                onClick={handleToggleFavorite}
                className={`transition-colors ${
                  isFavorited ? 'text-red-600 hover:text-red-700' : 'text-gray-400 hover:text-red-600'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
              <span className="text-sm text-gray-600">
                Favorite ({favoriteCount})
              </span>
            </div>
          </div>

          {/* Right: Product Info */}
          <div>
            <div className="mb-4">
              <span className="inline-block px-2 py-1 text-xs bg-red-500 text-white rounded mb-2">
                Preferred
              </span>
              <h1 className="text-2xl text-gray-900 mb-2">{product.title}</h1>
            </div>

            {/* Rating */}
            <div className="flex items-center space-x-4 mb-4 pb-4 border-b">
              <div className="flex items-center">
                <span className="text-xl mr-2">{averageRating.toFixed(1)}</span>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= averageRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <span className="text-sm text-gray-600">{reviews.length} Ratings</span>
              <span className="text-sm text-gray-600">
                {product.soldCount || 0} Sold
              </span>
            </div>

            {/* Price */}
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <div className="flex items-baseline space-x-3">
                <span className="text-3xl text-green-600">${product.price.toFixed(2)}</span>
              </div>
            </div>

            {/* Stock Availability */}
            <div className="mb-4 pb-4 border-b">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-700">Stock:</span>
                {product.stock > 0 ? (
                  <span className="text-sm text-green-600">
                    {product.stock} available
                  </span>
                ) : (
                  <span className="text-sm text-red-600">Out of stock</span>
                )}
              </div>
            </div>

            {/* Shop Address */}
            <div className="mb-4 pb-4 border-b">
              <div className="flex items-start space-x-2">
                <MapPin className="h-5 w-5 text-gray-600 mt-1" />
                <div>
                  <span className="text-sm text-gray-700">Pickup Address</span>
                  <p className="text-sm text-gray-600">
                    {product.sellerAddress || 'Address not provided'}
                  </p>
                </div>
              </div>
            </div>

            {/* Shopping Guarantee */}
            <div className="flex items-start space-x-2 mb-4">
              <ShieldCheck className="h-5 w-5 text-green-600 mt-1" />
              <div>
                <span className="text-sm text-gray-700">Shopping Guarantee</span>
                <p className="text-sm text-gray-600">Free & Easy Returns · Merchandise Protection</p>
              </div>
            </div>

            {/* Category */}
            <div className="mb-4">
              <span className="text-sm text-gray-700 mr-2">Category:</span>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded">
                {product.category}
              </span>
            </div>

            {/* Seller Info */}
            <div className="mb-4 pb-4 border-b">
              <span className="text-sm text-gray-700 mr-2">Seller:</span>
              <span className="text-sm text-gray-900">{product.sellerName}</span>
            </div>

            {/* Quantity Selector */}
            {product.stock > 0 && (
              <div className="flex items-center space-x-4 mb-6">
                <span className="text-sm text-gray-700">Quantity</span>
                <div className="flex items-center border border-gray-300 rounded">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 hover:bg-gray-100"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setQuantity(Math.max(1, Math.min(product.stock, val)));
                    }}
                    min="1"
                    max={product.stock}
                    className="w-16 text-center border-x border-gray-300 py-2"
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3 py-2 hover:bg-gray-100"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-xs text-gray-500">Max: {product.stock}</span>
              </div>
            )}

            {/* Action Buttons */}
            {user?.id !== product.sellerId ? (
              product.stock > 0 ? (
                <div className="flex space-x-4">
                  <button
                    onClick={handlePurchase}
                    className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-md hover:bg-blue-50 transition-colors"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    <span>Add To Cart</span>
                  </button>
                  <button
                    onClick={handlePurchase}
                    className="flex-1 px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              ) : (
                <div className="px-6 py-3 bg-red-100 text-red-600 rounded-md text-center">
                  Out of Stock
                </div>
              )
            ) : (
              <div className="px-6 py-3 bg-gray-100 text-gray-600 rounded-md text-center">
                This is your product
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Description */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl text-gray-900 mb-4">Product Description</h2>
        <p className="text-gray-700 leading-relaxed">{product.description}</p>
      </div>

      {/* Customer Reviews */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl text-gray-900 mb-4">Customer Reviews</h2>

        {/* Rating Summary */}
        <div className="flex items-center space-x-6 mb-6 pb-6 border-b">
          <div className="text-center">
            <div className="text-3xl text-gray-900 mb-1">{averageRating.toFixed(1)}</div>
            <div className="flex mb-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= averageRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <div className="text-sm text-gray-600">{reviews.length} ratings</div>
          </div>
        </div>

        {/* Write a Review */}
        {user && user.id !== product.sellerId && (
          <div className="mb-6 pb-6 border-b">
            <h3 className="text-lg text-gray-900 mb-4">Write a Review</h3>
            <div className="mb-4">
              <label className="block text-sm text-gray-700 mb-2">Your Rating</label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                  >
                    <Star
                      className={`h-6 w-6 cursor-pointer ${
                        star <= newReview.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-700 mb-2">Your Review</label>
              <textarea
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                placeholder="Share your thoughts about this product..."
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              onClick={handleSubmitReview}
              disabled={isSubmittingReview}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="border-b pb-4 last:border-b-0">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white">
                    {review.userName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm text-gray-900">{review.userName}</div>
                    <div className="flex items-center space-x-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3 w-3 ${
                              star <= review.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-700 ml-13">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
