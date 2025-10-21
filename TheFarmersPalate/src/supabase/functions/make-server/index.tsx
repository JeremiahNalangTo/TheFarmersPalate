import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();
app.use("*", cors());
app.use("*", logger(console.log));

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

// Helper function to generate unique IDs
const generateId = () => crypto.randomUUID();

// Helper function to verify user authentication
async function authenticateUser(request: Request) {
  const accessToken = request.headers
    .get("Authorization")
    ?.split(" ")[1];
  if (!accessToken) {
    return { user: null, error: "No access token provided" };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return { user: null, error: "Invalid or expired token" };
  }

  return { user, error: null };
}

// User Signup
app.post("/make-server-0ee4fe7d/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();

    if (!email || !password || !name) {
      return c.json(
        { error: "Email, password, and name are required" },
        400,
      );
    }

    const userRole = role === "admin" ? "admin" : "user";

    const { data, error } =
      await supabase.auth.admin.createUser({
        email,
        password,
        user_metadata: { name, role: userRole },
        // Automatically confirm the user's email since an email server hasn't been configured.
        email_confirm: true,
      });

    if (error) {
      console.log(
        `Error creating user during signup: ${error.message}`,
      );
      return c.json({ error: error.message }, 400);
    }

    // Store user data in KV store
    const userId = data.user.id;
    await kv.set(`users:${userId}`, {
      id: userId,
      email,
      name,
      role: userRole,
      createdAt: new Date().toISOString(),
    });

    // Initialize empty arrays for user's products and orders
    await kv.set(`user_products:${userId}`, []);
    await kv.set(`user_orders:${userId}`, []);

    return c.json({
      success: true,
      user: { id: userId, email, name, role: userRole },
    });
  } catch (error) {
    console.log(`Error in signup endpoint: ${error}`);
    return c.json(
      { error: "Internal server error during signup" },
      500,
    );
  }
});

// Get current user info
app.get("/make-server-0ee4fe7d/user", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const userData = await kv.get(`users:${user.id}`);

    if (!userData) {
      return c.json({ error: "User data not found" }, 404);
    }

    return c.json({ user: userData });
  } catch (error) {
    console.log(`Error fetching user info: ${error}`);
    return c.json(
      { error: "Internal server error while fetching user" },
      500,
    );
  }
});

// Update user profile
app.put("/make-server-0ee4fe7d/user/profile", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const { name, profilePicture } = await c.req.json();

    const userData = await kv.get(`users:${user.id}`);

    if (!userData) {
      return c.json({ error: "User data not found" }, 404);
    }

    // Update user data
    userData.name = name || userData.name;
    userData.profilePicture = profilePicture || userData.profilePicture;
    userData.updatedAt = new Date().toISOString();

    await kv.set(`users:${user.id}`, userData);

    console.log(`✅ Profile updated for user ${user.id}:`, {
      name: userData.name,
      hasProfilePicture: !!userData.profilePicture
    });

    return c.json({ 
      success: true, 
      user: userData 
    });
  } catch (error) {
    console.log(`Error updating user profile: ${error}`);
    return c.json(
      { error: "Internal server error while updating profile" },
      500,
    );
  }
});

// Get all products
app.get("/make-server-0ee4fe7d/products", async (c) => {
  try {
    const products = await kv.getByPrefix("products:");
    console.log(`📋 GET All Products - Total: ${products?.length || 0}`);
    if (products && products.length > 0) {
      console.log(`📋 Sample product stocks:`, products.slice(0, 3).map(p => ({
        id: p.id,
        title: p.title,
        stock: p.stock,
        soldCount: p.soldCount
      })));
    }
    return c.json({ products: products || [] });
  } catch (error) {
    console.log(`Error fetching products: ${error}`);
    return c.json(
      {
        error: "Internal server error while fetching products",
      },
      500,
    );
  }
});

// Create new product (authenticated)
app.post("/make-server-0ee4fe7d/products", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const {
      title,
      description,
      price,
      image,
      category,
      sellerAddress,
      stock,
    } = await c.req.json();

    if (!title || !price) {
      return c.json(
        { error: "Title and price are required" },
        400,
      );
    }

    const userData = await kv.get(`users:${user.id}`);
    const productId = generateId();

    const product = {
      id: productId,
      title,
      description: description || "",
      price: parseFloat(price),
      image: image || "",
      category: category || "Other",
      sellerAddress: sellerAddress || "",
      stock: parseInt(stock) || 0,
      soldCount: 0,
      favoriteCount: 0,
      sellerId: user.id,
      sellerName: userData.name || "Unknown",
      status: "available",
      createdAt: new Date().toISOString(),
    };

    await kv.set(`products:${productId}`, product);

    // Add to user's products
    const userProducts =
      (await kv.get(`user_products:${user.id}`)) || [];
    userProducts.push(productId);
    await kv.set(`user_products:${user.id}`, userProducts);

    return c.json({ success: true, product });
  } catch (error) {
    console.log(`Error creating product: ${error}`);
    return c.json(
      { error: "Internal server error while creating product" },
      500,
    );
  }
});

// Update product
app.put("/make-server-0ee4fe7d/products/:id", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const productId = c.req.param("id");
    const product = await kv.get(`products:${productId}`);

    if (!product) {
      return c.json({ error: "Product not found" }, 404);
    }

    const userData = await kv.get(`users:${user.id}`);

    // Check if user is the seller or admin
    if (
      product.sellerId !== user.id &&
      userData.role !== "admin"
    ) {
      return c.json(
        { error: "Not authorized to update this product" },
        403,
      );
    }

    const updates = await c.req.json();
    
    // Preserve critical fields that shouldn't be changed via edit
    const updatedProduct = {
      ...product,
      ...updates,
      id: productId,
      sellerId: product.sellerId, // Preserve seller
      sellerName: product.sellerName, // Preserve seller name
      soldCount: product.soldCount, // Preserve sold count
      favoriteCount: product.favoriteCount, // Preserve favorite count
      createdAt: product.createdAt, // Preserve creation date
    };
    
    // Update status based on stock
    if (updatedProduct.stock === 0) {
      updatedProduct.status = "out_of_stock";
    } else if (updatedProduct.stock > 0 && product.status === "out_of_stock") {
      updatedProduct.status = "available";
    }

    await kv.set(`products:${productId}`, updatedProduct);

    return c.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.log(`Error updating product: ${error}`);
    return c.json(
      { error: "Internal server error while updating product" },
      500,
    );
  }
});

// Delete product (admin or owner)
app.delete("/make-server-0ee4fe7d/products/:id", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const productId = c.req.param("id");
    const product = await kv.get(`products:${productId}`);

    if (!product) {
      return c.json({ error: "Product not found" }, 404);
    }

    const userData = await kv.get(`users:${user.id}`);

    // Check if user is the seller or admin
    if (
      product.sellerId !== user.id &&
      userData.role !== "admin"
    ) {
      return c.json(
        { error: "Not authorized to delete this product" },
        403,
      );
    }

    await kv.del(`products:${productId}`);

    // Remove from user's products
    const userProducts =
      (await kv.get(`user_products:${product.sellerId}`)) || [];
    const updatedProducts = userProducts.filter(
      (id: string) => id !== productId,
    );
    await kv.set(
      `user_products:${product.sellerId}`,
      updatedProducts,
    );

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting product: ${error}`);
    return c.json(
      { error: "Internal server error while deleting product" },
      500,
    );
  }
});

// Helper function to send email receipt
async function sendEmailReceipt(order: any, buyerEmail: string) {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  
  if (!resendApiKey) {
    console.error("⚠️ RESEND_API_KEY not configured - emails will not be sent!");
    console.error("Please add RESEND_API_KEY to Supabase Edge Functions secrets");
    return { success: false, error: "Email service not configured" };
  }

  // Calculate pickup date (1 week from now)
  const pickupDate = new Date(order.createdAt);
  pickupDate.setDate(pickupDate.getDate() + 7);
  const pickupDateStr = pickupDate.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  try {
    console.log(`📧 Attempting to send email to: ${buyerEmail}`);
    
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "The Farmer's Palate <onboarding@resend.dev>",
        to: [buyerEmail],
        subject: "Order Confirmation - The Farmer's Palate",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Thank you for using The Farmer's Palate pre-order website!</h2>
            <p>You have successfully placed an order.</p>
            
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Order Details:</h3>
              <p><strong>${order.quantity}</strong> of <strong>${order.productTitle}</strong> for <strong>${order.totalPrice.toFixed(2)}</strong></p>
              <p>From: <strong>${order.sellerName}</strong></p>
            </div>
            
            <div style="background-color: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 20px 0;">
              <p style="margin: 0;"><strong>Important:</strong> You have to claim this ordered item by <strong>${pickupDateStr}</strong> or the item will be cancelled.</p>
            </div>
            
            <p>Once again, this is the TFP team. Thank you for using the web, have a great day!</p>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
            <p style="color: #6b7280; font-size: 12px;">The Farmer's Palate - Fresh from Farm to Table</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error(`❌ Failed to send email to ${buyerEmail}:`, errorData);
      return { success: false, error: errorData };
    } else {
      const result = await response.json();
      console.log(`✅ Email receipt sent successfully to ${buyerEmail}`, result);
      return { success: true, emailId: result.id };
    }
  } catch (error) {
    console.error(`❌ Error sending email to ${buyerEmail}:`, error);
    return { success: false, error: String(error) };
  }
}

// Create order (purchase product)
app.post("/make-server-0ee4fe7d/orders", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const { productId, quantity } = await c.req.json();

    if (!productId) {
      return c.json({ error: "Product ID is required" }, 400);
    }

    const product = await kv.get(`products:${productId}`);

    if (!product) {
      return c.json({ error: "Product not found" }, 404);
    }

    console.log(`📦 BEFORE ORDER - Product ${productId}:`, {
      stock: product.stock,
      soldCount: product.soldCount,
      status: product.status
    });

    if (product.status !== "available") {
      return c.json({ error: "Product is not available" }, 400);
    }

    const qty = quantity || 1;

    // Check stock availability
    if (product.stock < qty) {
      return c.json({ 
        error: `Insufficient stock. Only ${product.stock} items available.` 
      }, 400);
    }

    const orderId = generateId();
    const userData = await kv.get(`users:${user.id}`);

    // Calculate pickup date (1 week from now)
    const pickupDate = new Date();
    pickupDate.setDate(pickupDate.getDate() + 7);

    const order = {
      id: orderId,
      productId,
      productTitle: product.title,
      productImage: product.image,
      buyerId: user.id,
      buyerName: userData.name,
      buyerEmail: userData.email,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      price: product.price,
      quantity: qty,
      totalPrice: product.price * qty,
      status: "completed",
      pickupDate: pickupDate.toISOString(),
      createdAt: new Date().toISOString(),
    };

    // Decrement stock and increment sold count
    const oldStock = product.stock;
    const oldSoldCount = product.soldCount || 0;
    
    product.stock -= qty;
    product.soldCount = (product.soldCount || 0) + qty;
    
    // Update product status if out of stock
    if (product.stock === 0) {
      product.status = "out_of_stock";
    }
    
    console.log(`📦 UPDATING - Product ${productId}:`, {
      oldStock,
      newStock: product.stock,
      oldSoldCount,
      newSoldCount: product.soldCount,
      quantity: qty,
      newStatus: product.status
    });
    
    await kv.set(`products:${productId}`, product);
    
    // Verify the update was saved
    const verifyProduct = await kv.get(`products:${productId}`);
    console.log(`✅ AFTER UPDATE - Product ${productId}:`, {
      stock: verifyProduct.stock,
      soldCount: verifyProduct.soldCount,
      status: verifyProduct.status
    });

    await kv.set(`orders:${orderId}`, order);

    // Add to buyer's orders
    const buyerOrders =
      (await kv.get(`user_orders:${user.id}`)) || [];
    buyerOrders.push(orderId);
    await kv.set(`user_orders:${user.id}`, buyerOrders);

    // Add to seller's orders
    const sellerOrders =
      (await kv.get(`user_orders:${product.sellerId}`)) || [];
    sellerOrders.push(orderId);
    await kv.set(
      `user_orders:${product.sellerId}`,
      sellerOrders,
    );

    // Send email receipt
    const emailResult = await sendEmailReceipt(order, userData.email);
    
    // Log email status but don't fail the order if email fails
    if (emailResult && !emailResult.success) {
      console.log(`⚠️ Order completed but email failed: ${emailResult.error}`);
    }

    return c.json({ 
      success: true, 
      order,
      emailSent: emailResult?.success || false,
      updatedProduct: {
        id: productId,
        stock: verifyProduct.stock,
        soldCount: verifyProduct.soldCount,
        status: verifyProduct.status
      }
    });
  } catch (error) {
    console.log(`Error creating order: ${error}`);
    return c.json(
      { error: "Internal server error while creating order" },
      500,
    );
  }
});

// Get user's orders
app.get("/make-server-0ee4fe7d/orders", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const orderIds =
      (await kv.get(`user_orders:${user.id}`)) || [];
    const orders = await kv.mget(
      orderIds.map((id: string) => `orders:${id}`),
    );

    return c.json({ orders: orders || [] });
  } catch (error) {
    console.log(`Error fetching orders: ${error}`);
    return c.json(
      { error: "Internal server error while fetching orders" },
      500,
    );
  }
});

// Admin: Get all users
app.get("/make-server-0ee4fe7d/admin/users", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const userData = await kv.get(`users:${user.id}`);

    if (userData.role !== "admin") {
      return c.json({ error: "Admin access required" }, 403);
    }

    const users = await kv.getByPrefix("users:");
    return c.json({ users: users || [] });
  } catch (error) {
    console.log(`Error fetching users (admin): ${error}`);
    return c.json(
      { error: "Internal server error while fetching users" },
      500,
    );
  }
});

// Admin: Get all orders
app.get("/make-server-0ee4fe7d/admin/orders", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const userData = await kv.get(`users:${user.id}`);

    if (userData.role !== "admin") {
      return c.json({ error: "Admin access required" }, 403);
    }

    const orders = await kv.getByPrefix("orders:");
    return c.json({ orders: orders || [] });
  } catch (error) {
    console.log(`Error fetching orders (admin): ${error}`);
    return c.json(
      { error: "Internal server error while fetching orders" },
      500,
    );
  }
});

// Get single product details
app.get("/make-server-0ee4fe7d/products/:id", async (c) => {
  try {
    const productId = c.req.param("id");
    const product = await kv.get(`products:${productId}`);

    if (!product) {
      return c.json({ error: "Product not found" }, 404);
    }

    console.log(`🔍 GET Product ${productId}:`, {
      stock: product.stock,
      soldCount: product.soldCount,
      status: product.status
    });

    return c.json({ product });
  } catch (error) {
    console.log(`Error fetching product details: ${error}`);
    return c.json(
      {
        error:
          "Internal server error while fetching product details",
      },
      500,
    );
  }
});

// Get product reviews
app.get(
  "/make-server-0ee4fe7d/products/:id/reviews",
  async (c) => {
    try {
      const productId = c.req.param("id");
      const reviews =
        (await kv.get(`product_reviews:${productId}`)) || [];

      return c.json({ reviews });
    } catch (error) {
      console.log(`Error fetching product reviews: ${error}`);
      return c.json(
        {
          error: "Internal server error while fetching reviews",
        },
        500,
      );
    }
  },
);

// Post product review
app.post(
  "/make-server-0ee4fe7d/products/:id/reviews",
  async (c) => {
    try {
      const { user, error } = await authenticateUser(c.req.raw);

      if (error || !user) {
        return c.json({ error: error || "Unauthorized" }, 401);
      }

      const productId = c.req.param("id");
      const { rating, comment } = await c.req.json();

      if (!rating || !comment) {
        return c.json(
          { error: "Rating and comment are required" },
          400,
        );
      }

      const product = await kv.get(`products:${productId}`);

      if (!product) {
        return c.json({ error: "Product not found" }, 404);
      }

      // Prevent users from reviewing their own products
      if (product.sellerId === user.id) {
        return c.json(
          { error: "Cannot review your own product" },
          400,
        );
      }

      const userData = await kv.get(`users:${user.id}`);
      const reviewId = generateId();

      const review = {
        id: reviewId,
        productId,
        userId: user.id,
        userName: userData.name,
        rating: parseInt(rating),
        comment,
        createdAt: new Date().toISOString(),
      };

      // Get existing reviews and add new one
      const reviews =
        (await kv.get(`product_reviews:${productId}`)) || [];
      reviews.push(review);
      await kv.set(`product_reviews:${productId}`, reviews);

      return c.json({ success: true, review });
    } catch (error) {
      console.log(`Error posting product review: ${error}`);
      return c.json(
        { error: "Internal server error while posting review" },
        500,
      );
    }
  },
);

// Toggle favorite on a product
app.post("/make-server-0ee4fe7d/products/:id/favorite", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const productId = c.req.param("id");
    const product = await kv.get(`products:${productId}`);

    if (!product) {
      return c.json({ error: "Product not found" }, 404);
    }

    // Get user's favorites
    const userFavorites = (await kv.get(`user_favorites:${user.id}`)) || [];
    
    let isFavorited = false;
    
    if (userFavorites.includes(productId)) {
      // Remove from favorites
      const updatedFavorites = userFavorites.filter((id: string) => id !== productId);
      await kv.set(`user_favorites:${user.id}`, updatedFavorites);
      
      // Decrement favorite count
      product.favoriteCount = Math.max((product.favoriteCount || 0) - 1, 0);
      isFavorited = false;
    } else {
      // Add to favorites
      userFavorites.push(productId);
      await kv.set(`user_favorites:${user.id}`, userFavorites);
      
      // Increment favorite count
      product.favoriteCount = (product.favoriteCount || 0) + 1;
      isFavorited = true;
    }
    
    await kv.set(`products:${productId}`, product);

    return c.json({ 
      success: true, 
      isFavorited, 
      favoriteCount: product.favoriteCount 
    });
  } catch (error) {
    console.log(`Error toggling favorite: ${error}`);
    return c.json(
      { error: "Internal server error while toggling favorite" },
      500,
    );
  }
});

// Get user's favorites
app.get("/make-server-0ee4fe7d/favorites", async (c) => {
  try {
    const { user, error } = await authenticateUser(c.req.raw);

    if (error || !user) {
      return c.json({ error: error || "Unauthorized" }, 401);
    }

    const favoriteIds = (await kv.get(`user_favorites:${user.id}`)) || [];
    
    return c.json({ favorites: favoriteIds });
  } catch (error) {
    console.log(`Error fetching favorites: ${error}`);
    return c.json(
      { error: "Internal server error while fetching favorites" },
      500,
    );
  }
});

Deno.serve(app.fetch);
