import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef, useMemo } from 'react';
import type { LucideIcon } from "lucide-react";
import logo from "../assets/logo.png";
import { supabase } from "@/integrations/supabase/client";
import {
  ArrowRight,
  BookOpen,
  BookMarked,
  Boxes,
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  Compass,
  CreditCard,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Tag,
  Truck,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import bookstoreHero from "@/assets/bookstore-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bookroom — Simple Online Bookstore" },
      { name: "description", content: "Browse books, manage a cart, place dummy-payment orders, and manage inventory in Bookroom." },
      { property: "og:title", content: "Bookroom — Simple Online Bookstore" },
      { property: "og:description", content: "Browse books, manage a cart, place dummy-payment orders, and manage inventory in Bookroom." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
  }),
  component: Bookroom,
});

type Book = {
  id: number;
  title: string;
  author: string;
  category: string;
  price: number;
  stock: number;
  rating: number;
  cover: string;
  description: string;
  isbn: string;
  publisher: string;
  publicationDate: string;
  author_id: number;
  category_id: number;
};

type CartLine = { bookId: number; quantity: number };
type Module = "home" | "books" | "customers" | "orders" | "admin-orders" | "inventory" | "admin-customers" | "reviews";
type AccountProfile = { id: string; name: string; email: string; phone: string | null; address?: string | undefined; language?: string; notifications?: boolean; cardNumber?: string; cardExpiry?: string; cardCvv?: string; upiId?: string; upiApp?: string; };
type Author = { id: number; name: string; bio?: string };
type Category = { id: number; name: string; description?: string };
type Order = {
  id: string;
  customerId: string;
  items: CartLine[];
  total: number;
  status: "Pending" | "Confirmed" | "Shipped" | "Out for Delivery" | "Delivered" | "Cancelled";
  paymentStatus: "Pending" | "Successful" | "Failed" | "Refunded";
  orderDate: string;
  shippedDate?: string;
  outForDeliveryDate?: string;
  deliveredDate?: string;
  deliveryAddress?: string;
  trackingNumber?: string;
};
type Review = {
  id: string;
  bookId: number;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
};

const navItems: { id: Module; label: string; icon: LucideIcon; adminOnly?: boolean }[] = [
  { id: "home", label: "Overview", icon: LayoutDashboard },
  { id: "books", label: "Book catalog", icon: BookOpen },
  { id: "customers", label: "Customer space", icon: Users },
  { id: "orders", label: "Orders & delivery", icon: Truck },
  { id: "inventory", label: "Inventory desk", icon: Boxes, adminOnly: true },
  { id: "admin-orders", label: "Order management", icon: ClipboardList, adminOnly: true },
  { id: "admin-customers", label: "Customer management", icon: Users, adminOnly: true },
  { id: "reviews", label: "Reviews", icon: Star },
];

const money = (value: number) => `₹${value.toFixed(2)}`;

// Supabase cart management functions
async function getOrCreateCart(userId: string) {
  // Try to get existing cart
  const { data: existingCart, error: fetchError } = await supabase
    .from('shopping_carts')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .single();

  if (fetchError && fetchError.code !== 'PGRST116') {
    console.error('Error fetching cart:', fetchError);
    // If RLS error, try to create cart directly
    if (fetchError.code === '42501') {
      // RLS violation - try to create cart using RPC or handle differently
      console.log('RLS policy violation, attempting alternative cart creation');
    } else {
      return null;
    }
  }

  if (existingCart) {
    return existingCart.id;
  }

  // Create new cart
  const { data: newCart, error: createError } = await supabase
    .from('shopping_carts')
    .insert({
      user_id: userId,
      status: 'active'
    })
    .select()
    .single();

  if (createError) {
    console.error('Error creating cart:', createError);
    // If RLS error, return null and handle gracefully
    if (createError.code === '42501') {
      console.log('Cannot create cart due to RLS policy');
    }
    return null;
  }

  return newCart.id;
}

async function loadCartItems(cartId: string) {
  const { data, error } = await supabase
    .from('cart_items')
    .select('*')
    .eq('cart_id', cartId);

  if (error) {
    console.error('Error loading cart items:', error);
    return [];
  }

  return data.map(item => ({
    bookId: item.book_id,
    quantity: item.quantity
  }));
}

async function addCartItem(cartId: string, bookId: number, quantity: number = 1) {
  const { error } = await supabase
    .from('cart_items')
    .upsert({
      cart_id: cartId,
      book_id: bookId,
      quantity: quantity
    }, {
      onConflict: 'cart_id,book_id'
    });

  if (error) {
    console.error('Error adding cart item:', error);
    return false;
  }

  return true;
}

async function updateCartItem(cartId: string, bookId: number, quantity: number) {
  if (quantity <= 0) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('cart_id', cartId)
      .eq('book_id', bookId);

    if (error) {
      console.error('Error removing cart item:', error);
      return false;
    }
    return true;
  }

  const { error } = await supabase
    .from('cart_items')
    .update({ quantity: quantity })
    .eq('cart_id', cartId)
    .eq('book_id', bookId);

  if (error) {
    console.error('Error updating cart item:', error);
    return false;
  }

  return true;
}

async function clearCart(cartId: string) {
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('cart_id', cartId);

  if (error) {
    console.error('Error clearing cart:', error);
    return false;
  }

  return true;
}

// Supabase data fetching functions
async function fetchBooksFromSupabase() {
  const { data, error } = await supabase
    .from('books')
    .select(`
      *,
      authors:author_id (name),
      categories:category_id (name)
    `);
  
  if (error) {
    console.error('Error fetching books:', error);
    return [];
  }
  
  return data.map(book => ({
    id: book.id,
    title: book.title,
    author: book.authors?.name || 'Unknown',
    category: book.categories?.name || 'Uncategorized',
    price: book.price,
    stock: book.stock,
    rating: book.rating,
    cover: book.cover,
    description: book.description,
    isbn: book.isbn,
    publisher: book.publisher,
    publicationDate: book.publication_date || '',
    author_id: book.author_id,
    category_id: book.category_id
  }));
}

async function fetchAuthorsFromSupabase() {
  const { data, error } = await supabase
    .from('authors')
    .select('*');
  
  if (error) {
    console.error('Error fetching authors:', error);
    return [];
  }
  
  return data.map(author => ({
    id: author.id,
    name: author.name,
    bio: author.bio
  }));
}

async function fetchCategoriesFromSupabase() {
  const { data, error } = await supabase
    .from('categories')
    .select('*');
  
  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
  
  return data.map(category => ({
    id: category.id,
    name: category.name,
    description: category.description
  }));
}

async function fetchReviewsFromSupabase() {
  const { data, error } = await supabase
    .from('reviews')
    .select('*');
  
  if (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
  
  console.log('Fetched reviews from Supabase:', data);
  return data.map(review => ({
    id: review.id,
    bookId: review.book_id,
    customerId: review.user_id,
    customerName: review.display_name,
    rating: review.rating,
    comment: review.body,
    date: review.created_at?.split('T')[0] || ''
  }));
}

async function fetchOrdersFromSupabase(userId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*),
      deliveries (*)
    `)
    .eq('user_id', userId);
  
  if (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
  
  return data.map(order => {
    const statusMap: Record<string, "Pending" | "Confirmed" | "Shipped" | "Out for Delivery" | "Delivered" | "Cancelled"> = {
      'delivered': 'Delivered',
      'shipped': 'Shipped',
      'out_for_delivery': 'Out for Delivery',
      'processing': 'Confirmed',
      'order_placed': 'Pending',
      'cancelled': 'Cancelled'
    };
    
    return {
      id: order.order_number,
      customerId: order.user_id,
      items: order.order_items.map(item => ({
        bookId: item.book_id,
        quantity: item.quantity
      })),
      total: order.total,
      status: statusMap[order.delivery_status as string] || 'Pending',
      paymentStatus: order.payment_status === 'demo_recorded' ? 'Successful' : order.payment_status as "Pending" | "Successful" | "Failed" | "Refunded",
      orderDate: order.created_at.split('T')[0] || '',
      deliveryAddress: order.delivery_address,
      trackingNumber: (order.deliveries as any)?.tracking_number || ''
    };
  });
}

async function fetchAllOrdersFromSupabase() {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*),
      deliveries (*)
    `)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching all orders:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    return [];
  }
  
  console.log('Fetched orders:', data?.length || 0);
  console.log('Sample order with items:', data?.[0] ? { order_number: data[0].order_number, order_items: data[0].order_items } : null);
  
  // Fetch customer profiles separately
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, email');
  
  const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
  
  return data.map(order => {
    const profile = profileMap.get(order.user_id);
    const statusMap: Record<string, "Pending" | "Confirmed" | "Shipped" | "Out for Delivery" | "Delivered" | "Cancelled"> = {
      'delivered': 'Delivered',
      'shipped': 'Shipped',
      'out_for_delivery': 'Out for Delivery',
      'processing': 'Confirmed',
      'order_placed': 'Pending',
      'cancelled': 'Cancelled'
    };
    
    return {
      id: order.order_number,
      customerId: order.user_id,
      customerName: profile?.name || 'Unknown',
      customerEmail: profile?.email || 'Unknown',
      items: order.order_items?.map(item => ({
        bookId: item.book_id,
        quantity: item.quantity,
        title: item.title,
        unitPrice: item.unit_price
      })) || [],
      total: order.total,
      status: statusMap[order.delivery_status as string] || 'Pending',
      paymentStatus: order.payment_status === 'demo_recorded' ? 'Successful' : order.payment_status as "Pending" | "Successful" | "Failed" | "Refunded",
      orderDate: order.created_at.split('T')[0] || '',
      deliveryAddress: order.delivery_address,
      trackingNumber: (order.deliveries as any)?.tracking_number || ''
    };
  });
}

async function fetchCustomersFromSupabase() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*');
  
  if (error) {
    console.error('Error fetching customers:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    return [];
  }
  
  console.log('Fetched customers:', data?.length || 0);
  return data.map(profile => ({
    id: profile.id,
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    address: (profile as any).address || null,
    createdAt: profile.created_at
  }));
}

async function updateOrderStatus(orderId: string, newStatus: string) {
  const deliveryStatusMap: Record<string, string> = {
    'Pending': 'order_placed',
    'Confirmed': 'processing',
    'Shipped': 'shipped',
    'Out for Delivery': 'out_for_delivery',
    'Delivered': 'delivered',
    'Cancelled': 'cancelled'
  };

  const { error } = await supabase
    .from('orders')
    .update({ delivery_status: deliveryStatusMap[newStatus] || newStatus.toLowerCase() })
    .eq('order_number', orderId);

  if (error) {
    console.error('Error updating order status:', error);
    return false;
  }

  // Also update delivery status - skip if no delivery record exists
  // First check if delivery record exists
  const { data: deliveryData, error: deliveryCheckError } = await supabase
    .from('deliveries')
    .select('id')
    .eq('order_id', orderId)
    .maybeSingle();

  if (!deliveryCheckError && deliveryData) {
    const { error: deliveryError } = await supabase
      .from('deliveries')
      .update({ status: deliveryStatusMap[newStatus] || newStatus.toLowerCase() })
      .eq('id', deliveryData.id);

    if (deliveryError) {
      console.error('Error updating delivery status:', deliveryError);
    }
  }

  return true;
}

function SectionHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-terracotta">{eyebrow}</p><h1 className="text-4xl leading-none text-ink sm:text-5xl">{title}</h1>{description && <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}</div>{action}</div>;
}

function Stat({ icon: Icon, value, label }: { icon: LucideIcon; value: string; label: string }) { return <div className="flex items-center gap-4 border-t-2 border-ink py-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-moss-soft text-moss"><Icon className="h-5 w-5" /></span><div><p className="font-serif text-3xl text-ink">{value}</p><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p></div></div>; }

function ModalShell({ children, onClose, wide = false }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 sm:items-center sm:p-6">
      <div className={`relative max-h-[90vh] w-full overflow-y-auto bg-paper p-6 shadow-2xl sm:p-8 ${wide ? "max-w-2xl" : "max-w-lg"}`}>
        <Button variant="ghost" size="icon" className="absolute right-4 top-4" onClick={onClose} aria-label="Close dialog">
          <X />
        </Button>
        {children}
      </div>
    </div>
  );
}

function Bookroom() {
  const [activeModule, setActiveModule] = useState<Module>("home");
  const [books, setBooks] = useState<Book[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartId, setCartId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [forceAdminMode, setForceAdminMode] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState<string | false>(false);
  const [account, setAccount] = useState<AccountProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "info">("success");
  const [notifications, setNotifications] = useState<Array<{ id: number; message: string; type: "success" | "info"; timestamp: Date }>>([]);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Check for existing Supabase session on component mount
  useEffect(() => {
    async function checkSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // Fetch user profile
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profileError) {
            console.error('Error fetching profile:', profileError);
          }

          const profile: AccountProfile = {
            id: session.user.id,
            name: (profileData as any)?.['name'] || session.user.user_metadata?.['name'] || 'User',
            email: session.user.email || '',
            phone: (profileData as any)?.['phone'] || session.user.user_metadata?.['phone'] || null,
            address: (profileData as any)?.['address'] || undefined,
            language: (profileData as any)?.['language'] || 'English',
            notifications: (profileData as any)?.['notifications'] || false
          };

          // Check if this is the admin user
          const isAdminUser = session.user.email === 'veermomaya49@gmail.com';
          setIsAdmin(isAdminUser);

          setAccount(profile);
          showToastNotification(`Welcome back, ${profile.name}!`, "success");
          
          if (isAdminUser) {
            setActiveModule("inventory");
          }
        }
      } catch (error) {
        console.error('Error checking session:', error);
      }
    }
    
    checkSession();
  }, []);

  // Fetch data from Supabase on component mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [booksData, authorsData, categoriesData, reviewsData] = await Promise.all([
          fetchBooksFromSupabase(),
          fetchAuthorsFromSupabase(),
          fetchCategoriesFromSupabase(),
          fetchReviewsFromSupabase()
        ]);
        
        setBooks(booksData);
        setAuthors(authorsData);
        setCategories(categoriesData);
        setReviews(reviewsData);
      } catch (error) {
        console.error('Error loading initial data:', error);
        showToastNotification("Failed to load data. Please check your connection.", "info");
      } finally {
        setLoading(false);
      }
    }
    
    loadInitialData();
  }, []);

  // Fetch orders when user is authenticated
  useEffect(() => {
    async function loadUserOrders() {
      if (account?.id) {
        try {
          const userOrders = await fetchOrdersFromSupabase(account.id);
          setOrders(userOrders);
        } catch (error) {
          console.error('Error loading user orders:', error);
        }
      }
    }
    
    loadUserOrders();
  }, [account?.id]);

  // Load cart when user is authenticated
  useEffect(() => {
    async function loadUserCart() {
      if (account?.id && !isAdmin) {
        try {
          const userCartId = await getOrCreateCart(account.id);
          if (userCartId) {
            setCartId(userCartId);
            const cartItems = await loadCartItems(userCartId);
            setCart(cartItems);
          }
        } catch (error) {
          console.error('Error loading user cart:', error);
        }
      } else {
        // Clear cart when user logs out or is admin
        setCart([]);
        setCartId(null);
      }
    }
    
    loadUserCart();
  }, [account?.id, isAdmin]);

  // Sync cart changes to Supabase
  useEffect(() => {
    if (!cartId || !account?.id) {
      return;
    }

    // Debounce cart sync to avoid too many API calls
    const timeoutId = setTimeout(async () => {
      try {
        // Clear existing cart items
        await clearCart(cartId);
        
        // Add all current cart items
        for (const item of cart) {
          await addCartItem(cartId, item.bookId, item.quantity);
        }
      } catch (error) {
        console.error('Error syncing cart to Supabase:', error);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [cart, cartId, account?.id]);

  const showToastNotification = (message: string, type: "success" | "info" = "success") => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
    
    // Add to notification history
    setNotifications(prev => [...prev, { id: Date.now(), message, type, timestamp: new Date() }]);
    setUnreadCount(prev => prev + 1);
  };


  const cartDetails = useMemo(() => cart.map((line) => ({ ...line, book: books.find((book) => book.id === line.bookId) })).filter((line): line is CartLine & { book: Book } => Boolean(line.book)), [cart, books]);
  const cartCount = cart.reduce((sum: number, line: CartLine) => sum + line.quantity, 0);
  const cartTotal = cartDetails.reduce((sum: number, line: CartLine & { book: Book }) => sum + line.book.price * line.quantity, 0);
  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesQuery = `${book.title} ${book.author} ${book.category} ${book.isbn}`.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = selectedCategory === "All" || book.category === selectedCategory;
      return matchesQuery && matchesCategory;
    });
  }, [books, query, selectedCategory]);

  const addToCart = async (bookId: number) => {
    const book = books.find(b => b.id === bookId);
    
    // Force authentication for cart operations
    if (!account?.id) {
      showToastNotification("Please sign in to add items to cart", "info");
      setAccountOpen(true);
      return;
    }

    // Try to get or create cart if cartId is not set
    if (!cartId) {
      try {
        const userCartId = await getOrCreateCart(account.id);
        if (userCartId) {
          setCartId(userCartId);
        } else {
          showToastNotification("Failed to initialize cart. Please try again.", "info");
          return;
        }
      } catch (error) {
        console.error('Error creating cart:', error);
        showToastNotification("Failed to initialize cart. Please try again.", "info");
        return;
      }
    }

    const existing = cart.find((line) => line.bookId === bookId);
    const newQuantity = existing ? Math.min(existing.quantity + 1, books.find((book) => book.id === bookId)?.stock ?? existing.quantity) : 1;
    
    const success = await addCartItem(cartId || '', bookId, newQuantity);
    if (success) {
      setCart((current) => {
        const existing = current.find((line) => line.bookId === bookId);
        if (existing) return current.map((line) => line.bookId === bookId ? { ...line, quantity: newQuantity } : line);
        return [...current, { bookId, quantity: 1 }];
      });
      showToastNotification(`Added ${book?.title || "book"} to cart`);
    } else {
      showToastNotification("Failed to add to cart", "info");
    }
  };

  const changeQuantity = async (bookId: number, amount: number) => {
    const newQuantity = cart.find(line => line.bookId === bookId)?.quantity ? Math.max(0, cart.find(line => line.bookId === bookId)!.quantity + amount) : 0;
    
    // Force authentication for cart operations
    if (!account?.id || !cartId) {
      return;
    }

    const success = await updateCartItem(cartId, bookId, newQuantity);
    if (success) {
      setCart((current) => current.map((line) => line.bookId === bookId ? { ...line, quantity: newQuantity } : line).filter((line) => line.quantity > 0));
    } else {
      showToastNotification("Failed to update cart", "info");
    }
  };
  const selectModule = (module: Module) => { setActiveModule(module); setMobileNavOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const addReview = async (review: Omit<Review, "id" | "date">) => {
    // Force authentication for reviews
    if (!account?.id) {
      showToastNotification("Please sign in to write reviews", "info");
      setAccountOpen(true);
      return;
    }

    // Save to Supabase
    try {
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          book_id: review.bookId,
          user_id: review.customerId,
          display_name: review.customerName,
          rating: review.rating,
          body: review.comment,
          approved: true
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding review:', error);
        return;
      }

      if (data) {
        const newReview: Review = {
          id: data.id,
          bookId: data.book_id,
          customerId: data.user_id,
          customerName: data.display_name,
          rating: data.rating,
          comment: data.body,
          date: data.created_at?.split('T')[0] || ''
        };
        console.log('Adding new review:', newReview);
        setReviews(prev => [...prev, newReview]);
      }
    } catch (error) {
      console.error('Error adding review:', error);
    }
  };

  return (
    <div className="bookroom-shell">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Button className="md:hidden" variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setMobileNavOpen(!mobileNavOpen)}><Menu /></Button>
            <button className="flex items-center text-left" onClick={() => selectModule("home")} aria-label="Go to Booksy overview">
              <img src={logo} alt="Booksy logo" className="h-16 w-35 rounded-full" />
            </button>
          </div>
          <div className="hidden items-center gap-6 md:flex">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">College project · bookstore desk</span>
            {account && <div className="relative"><Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => setNotificationPanelOpen(!notificationPanelOpen)}><Bell /></Button>{unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-terracotta text-[11px] font-bold text-cream">{unreadCount}</span>}</div>}
            <Button variant="outline" size="sm" onClick={() => setAccountOpen(true)}><CircleUserRound /> {account ? account.name : "Customer login"}</Button>
            <Button variant="default" size="sm" onClick={() => { if (!account) { setAccountOpen(true); } else { setCartOpen(true); } }}><ShoppingBag /> Cart <span className="rounded-full bg-primary-foreground/20 px-1.5 py-0.5 text-[11px]">{cartCount}</span></Button>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            {account && <div className="relative"><Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => setNotificationPanelOpen(!notificationPanelOpen)}><Bell /></Button>{unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-terracotta text-[11px] font-bold text-cream">{unreadCount}</span>}</div>}
            <Button variant="ghost" size="icon" aria-label="Open customer login" onClick={() => setAccountOpen(true)}><CircleUserRound /></Button>
            <Button variant="default" size="icon" aria-label={`Open cart with ${cartCount} items`} onClick={() => { if (!account) { setAccountOpen(true); } else { setCartOpen(true); } }}><ShoppingBag /></Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        <aside className={`${mobileNavOpen ? "block" : "hidden"} fixed inset-x-0 top-16 z-30 border-b border-line bg-paper p-4 md:sticky md:top-16 md:block md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:border-b-0 md:border-r md:p-6`}>
          <div className="mb-8 hidden md:block"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">Your reading desk</p><p className="mt-2 text-sm leading-5 text-muted-foreground">A simple place to discover your next good book.</p></div>
          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.filter(({ id, adminOnly }) => !adminOnly || isAdmin).map(({ id, label, icon: Icon }) => <Button key={id} variant={activeModule === id ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => selectModule(id)}><Icon /> {label}</Button>)}
          </nav>
          <div className="mt-8 border-t border-line pt-6"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Admin shortcuts</p>{isAdmin ? <Button variant="outline" className="w-full justify-start" onClick={() => selectModule("inventory")}><ClipboardList /> Admin dashboard</Button> : <Button variant="outline" className="w-full justify-start" onClick={() => { setForceAdminMode(true); setAccountOpen(true); setTimeout(() => setForceAdminMode(false), 100); }}><ShieldCheck /> Admin login</Button>}</div>
          <div className="mt-auto hidden rounded-md bg-moss p-4 text-cream md:block"><p className="font-serif text-lg">“Books are a uniquely portable magic.”</p><p className="mt-2 text-xs text-cream/70">— Stephen King</p></div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">
          {activeModule === "home" && <Overview onBrowse={() => selectModule("books")} onOpenOrders={() => selectModule("orders")} books={books} onSelectBook={setSelectedBook} account={account} onLogin={() => setAccountOpen(true)} onAdd={addToCart} cart={cart} changeQuantity={changeQuantity} loading={loading} reviews={reviews} />}
          {activeModule === "books" && <Catalog books={filteredBooks} query={query} setQuery={setQuery} onSelectBook={setSelectedBook} onAdd={addToCart} account={account} onLogin={() => setAccountOpen(true)} cart={cart} changeQuantity={changeQuantity} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} categories={categories} reviews={reviews} />}
          {activeModule === "customers" && <CustomerSpace onLogin={() => setAccountOpen(true)} onBrowse={() => selectModule("books")} account={account} onOpenOrders={() => selectModule("orders")} onSignOut={() => { setAccount(null); setIsAdmin(false); setActiveModule("home"); }} onUpdateAccount={(updates) => setAccount(prev => prev ? { ...prev, ...updates } : null)} onShowToast={showToastNotification} />}
          {activeModule === "orders" && <Orders orders={orders} account={account} onLogin={() => setAccountOpen(true)} />}
          {activeModule === "admin-orders" && isAdmin && <Orders orders={[]} account={account} onLogin={() => setAccountOpen(true)} isAdmin />}
          {activeModule === "inventory" && isAdmin && <Inventory books={books} setBooks={setBooks} authors={authors} categories={categories} />}
          {activeModule === "admin-customers" && isAdmin && <CustomerManagement />}
          {activeModule === "reviews" && <ReviewsModule reviews={reviews} books={books} onAddReview={addReview} account={account} onLogin={() => setAccountOpen(true)} />}
        </main>
      </div>

      {selectedBook && <BookDetails book={selectedBook} reviews={reviews} onClose={() => setSelectedBook(null)} onAdd={() => { addToCart(selectedBook.id); setSelectedBook(null); setCartOpen(true); }} account={account} onLogin={() => setAccountOpen(true)} onAddReview={addReview} />}
      {cartOpen && <CartDrawer details={cartDetails} total={cartTotal} onClose={() => setCartOpen(false)} onChange={changeQuantity} onCheckout={() => { setCartOpen(false); if (!account?.id) { setAccountOpen(true); } else { setCheckoutOpen(true); } }} />}
      {accountOpen && <AccountDialog account={account} onClose={() => setAccountOpen(false)} onAuthenticated={(profile, admin) => { setAccount(profile); setIsAdmin(admin); setAccountOpen(false); showToastNotification(`Welcome ${profile.name} to Booksy!`, "success"); if (admin) setActiveModule("inventory"); }} onSignedOut={() => { setAccount(null); setIsAdmin(false); setActiveModule("home"); setAccountOpen(false); }} forceAdminMode={forceAdminMode} />}
      {checkoutOpen && <CheckoutDialog total={cartTotal} onClose={() => setCheckoutOpen(false)} account={account} onComplete={async (deliveryDetails) => {
            try {
              // Force authentication - no demo mode
              if (!account?.id) {
                showToastNotification("Please sign in to place an order", "info");
                setCheckoutOpen(false);
                setAccountOpen(true);
                return;
              }

              // Call Supabase place_order function
              const itemsPayload = cart.map(line => ({
                book_id: line.bookId,
                quantity: line.quantity
              }));
              
              console.log('Items payload:', itemsPayload);
              console.log('Items JSON:', JSON.stringify(itemsPayload));

              const { data: orderData, error: orderError } = await supabase.rpc('place_order_for_user', {
                _user_id: account.id,
                _items: itemsPayload as any,
                _payment_method: deliveryDetails.paymentMethod,
                _delivery_name: deliveryDetails.fullName,
                _delivery_address: deliveryDetails.address
              });

              if (orderError) {
                console.error('Error placing order:', orderError);
                console.error('Error details:', JSON.stringify(orderError, null, 2));
                console.error('User ID:', account.id);
                console.error('Cart items:', cart);
                console.error('Delivery details:', deliveryDetails);
                showToastNotification(`Failed to place order: ${orderError.message}`, "info");
                return;
              }

              // Refresh books data to get updated stock
              const updatedBooks = await fetchBooksFromSupabase();
              setBooks(updatedBooks);

              // Refresh orders
              const userOrders = await fetchOrdersFromSupabase(account.id);
              setOrders(userOrders);

              setCheckoutOpen(false);
              setOrderPlaced((orderData as any)?.order_number || 'Unknown');
              setCart([]);
              
              // Clear cart from Supabase
              if (cartId) {
                await clearCart(cartId);
              }
              
              showToastNotification("Order placed successfully!", "success");
            } catch (error) {
              console.error('Error in checkout process:', error);
              showToastNotification("An error occurred. Please try again.", "info");
            }
          }} />}
      {orderPlaced && <OrderConfirmation onClose={() => setOrderPlaced(false)} orderId={orderPlaced} onTrackOrder={() => { setOrderPlaced(false); selectModule("orders"); }} />}
      {notificationPanelOpen && <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 sm:items-center sm:p-6"><div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto bg-paper p-6 shadow-2xl sm:p-8"><Button variant="ghost" size="icon" className="absolute right-4 top-4" onClick={() => setNotificationPanelOpen(false)} aria-label="Close notifications"><X /></Button><div className="mb-7 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Notifications</p><h2 className="mt-2 text-4xl text-ink">Your activity</h2></div>{unreadCount > 0 && <Button variant="outline" size="sm" onClick={() => setUnreadCount(0)}>Read all</Button>}</div><div className="space-y-3">{notifications.length === 0 ? <p className="text-sm text-muted-foreground">No notifications yet.</p> : notifications.slice().reverse().map((notif) => <div key={notif.id} className={`flex items-start gap-3 rounded-md border border-line p-4 ${notif.type === "success" ? "bg-moss-soft" : "bg-blue-50"}`}><div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${notif.type === "success" ? "bg-moss text-cream" : "bg-blue-600 text-cream"}`}>{notif.type === "success" ? <Check className="h-4 w-4" /> : <Bell className="h-4 w-4" />}</div><div className="flex-1"><p className="text-sm font-medium text-ink">{notif.message}</p><p className="mt-1 text-xs text-muted-foreground">{notif.timestamp.toLocaleString()}</p></div></div>)}</div></div></div>}
      {showToast && (
        <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-right duration-300">
          <div className={`flex items-center gap-3 rounded-md border border-line px-4 py-3 shadow-lg ${toastType === "success" ? "bg-moss text-cream" : "bg-blue-600 text-cream"}`}>
            {toastType === "success" ? <Check className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
            <span className="font-medium">{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function Overview({ onBrowse, onOpenOrders, books, onSelectBook, account, onLogin, onAdd, cart, changeQuantity, loading, reviews }: { onBrowse: () => void; onOpenOrders: () => void; books: Book[]; onSelectBook: (book: Book) => void; account: AccountProfile | null; onLogin: () => void; onAdd: (id: number) => void; cart: CartLine[]; changeQuantity: (id: number, amount: number) => void; loading: boolean; reviews: Review[] }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-terracotta border-t-transparent"></div>
          <p className="text-muted-foreground">Loading books...</p>
        </div>
      </div>
    );
  }

  return <div className="space-y-10">
    <section className="relative overflow-hidden rounded-md bg-ink text-cream shelf-shadow">
      <div className="absolute inset-0 paper-grid opacity-10" />
      <div className="relative grid min-h-[390px] items-end lg:grid-cols-[1fr_1fr]">
        <div className="max-w-xl p-7 sm:p-12 lg:pb-14"><p className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-sun"><span className="status-dot bg-sun" /> New arrivals are in</p><h1 className="text-5xl leading-[.96] sm:text-7xl">Find a story<br /><span className="text-sun">worth keeping.</span></h1><p className="mt-6 max-w-md text-sm leading-6 text-cream/70">A friendly, simple online bookstore for curious readers. Browse the shelf, save your favourites, and let your next chapter begin.</p><div className="mt-8 flex flex-wrap gap-3"><Button variant="default" className="bg-sun text-ink hover:bg-sun/90" onClick={onBrowse}>Explore the catalog <ArrowRight /></Button><Button variant="outline" className="border-cream/30 bg-transparent text-cream hover:bg-cream/10 hover:text-cream" onClick={onOpenOrders}>Track an order</Button></div></div>
        <div className="relative h-full min-h-[270px] p-4 sm:p-8 lg:min-h-0"><img src={bookstoreHero} alt="Three hardcover books on a terracotta shelf" width={1200} height={720} className="h-full min-h-[250px] w-full object-cover object-center" /></div>
      </div>
    </section>
    <section><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-terracotta">The shelf</p><h2 className="mt-1 text-3xl text-ink">Popular this week</h2></div><Button variant="link" className="hidden sm:inline-flex" onClick={onBrowse}>View all books <ArrowRight /></Button></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{books.slice(0, 4).map((book) => <BookCard key={book.id} book={book} onSelect={() => onSelectBook(book)} onAdd={() => onAdd(book.id)} compact account={account} onLogin={onLogin} cart={cart} changeQuantity={changeQuantity} reviews={reviews} />)}</div></section>
    <section className="grid gap-4 sm:grid-cols-3"><Stat icon={BookOpen} value="248" label="Books in catalog" /><Stat icon={Users} value="1,284" label="Happy readers" /><Stat icon={PackageCheck} value="98%" label="Orders delivered" /></section>
  </div>;
}

function Catalog({ books, query, setQuery, onSelectBook, onAdd, account, onLogin, cart, changeQuantity, selectedCategory, setSelectedCategory, categories, reviews }: { books: Book[]; query: string; setQuery: (value: string) => void; onSelectBook: (book: Book) => void; onAdd: (id: number) => void; account: AccountProfile | null; onLogin: () => void; cart: CartLine[]; changeQuantity: (id: number, amount: number) => void; selectedCategory: string; setSelectedCategory: (category: string) => void; categories: Category[]; reviews: Review[] }) {
  const uniqueCategories = ["All", ...Array.from(new Set(books.map(book => book.category)))];
  
  return (
    <div>
      <SectionHeading
        eyebrow="Module 01 · books, authors & categories"
        title="The book catalog"
        description="Search the collection, explore book details, and add your next read to the cart."
        action={
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, author, category, ISBN"
                className="pl-9 bg-cream"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-md border border-line bg-cream px-3 py-2 text-sm"
            >
              <option value="All">All Categories</option>
              {uniqueCategories.slice(1).map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        }
      />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{books.length} results</Badge>
        <Badge variant="outline"><Tag /> {categories.length} categories</Badge>
        <Badge variant="outline"><Users /> {Array.from(new Set(books.map(book => book.author))).length} authors</Badge>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            onSelect={() => onSelectBook(book)}
            onAdd={() => onAdd(book.id)}
            account={account}
            onLogin={onLogin}
            cart={cart}
            changeQuantity={changeQuantity}
            reviews={reviews}
          />
        ))}
      </div>
      {books.length === 0 && (
        <div className="border border-dashed border-line py-20 text-center">
          <Search className="mx-auto mb-3 text-muted-foreground" />
          <p className="font-serif text-2xl">No books found</p>
          <p className="mt-2 text-sm text-muted-foreground">Try a different title, author, category, or ISBN.</p>
        </div>
      )}
    </div>
  );
}

function BookCard({ book, onSelect, onAdd, compact = false, account, onLogin, cart, changeQuantity, reviews }: { book: Book; onSelect: () => void; onAdd: () => void; compact?: boolean; account: AccountProfile | null; onLogin: () => void; cart: CartLine[]; changeQuantity: (id: number, amount: number) => void; reviews: Review[] }) {
  const handleAddToCart = () => {
    if (!account) {
      onLogin();
      return;
    }
    onAdd();
  };

  const cartItem = cart.find(line => line.bookId === book.id);
  const quantity = cartItem?.quantity || 0;
  const bookReviews = reviews.filter(r => r.bookId === book.id);
  const reviewCount = bookReviews.length;

  return <article className={`group border border-line bg-cream p-3 transition-transform hover:-translate-y-1 ${compact ? "" : "rounded-md"}`}><button className={`relative block w-full overflow-hidden text-left ${compact ? "aspect-[4/3]" : "aspect-[5/4]"}`} onClick={onSelect} aria-label={`View details for ${book.title}`}><div className={`${book.cover} flex h-full items-end justify-between p-5 text-cream`}><BookOpen className="h-8 w-8 opacity-60" /><span className="text-right font-serif text-lg leading-tight">{book.title}</span></div><div className="absolute left-3 top-3"><Badge className={book.stock === 0 ? "bg-destructive text-destructive-foreground" : "bg-cream text-ink"}>{book.stock === 0 ? "Out of stock" : `${book.stock} available`}</Badge></div></button><div className="px-1 pb-1 pt-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.1em] text-terracotta">{book.category}</p><h3 className="mt-1 text-xl leading-tight text-ink">{book.title}</h3><p className="mt-1 text-sm text-muted-foreground">by {book.author}</p></div><p className="font-semibold text-ink">{money(book.price)}</p></div><div className="mt-4 flex items-center justify-between gap-3"><span className="flex items-center gap-1 text-sm text-muted-foreground"><Star className="h-4 w-4 fill-sun text-sun" /> {book.rating} · {reviewCount} reviews</span>{quantity > 0 ? <div className="flex items-center gap-2"><Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeQuantity(book.id, -1)}><Minus className="h-3 w-3" /></Button><span className="w-6 text-center text-sm font-medium">{quantity}</span><Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeQuantity(book.id, 1)}><Plus className="h-3 w-3" /></Button></div> : <Button size="sm" variant={book.stock === 0 ? "outline" : "default"} disabled={book.stock === 0} onClick={handleAddToCart}>{book.stock === 0 ? "Unavailable" : <><Plus /> Add to cart</>}</Button>}</div></div></article>;
}

function CustomerSpace({ onLogin, onBrowse, account, onOpenOrders, onSignOut, onUpdateAccount, onShowToast }: { onLogin: () => void; onBrowse: () => void; account: AccountProfile | null; onOpenOrders: () => void; onSignOut: () => void; onUpdateAccount: (updates: Partial<AccountProfile>) => void; onShowToast: (message: string, type?: "success" | "info") => void }) {
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editPhone, setEditPhone] = useState(account?.phone || "");
  const [editAddress, setEditAddress] = useState(account?.address || "");
  const [editLanguage, setEditLanguage] = useState(account?.language || "English");
  const [editNotifications, setEditNotifications] = useState(account?.notifications || false);
  const [loading, setLoading] = useState(false);
  
  const handleSaveProfile = async () => {
    if (!account?.id) {
      onShowToast("Please sign in to update your profile", "info");
      return;
    }

    setLoading(true);
    try {
      const updateData: any = {
        phone: editPhone || null,
        language: editLanguage,
        notifications: editNotifications
      };
      if (editAddress !== undefined && editAddress !== null) {
        updateData.address = editAddress;
      } else if (editAddress === '') {
        updateData.address = null;
      }
      
      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', account.id);

      if (error) {
        console.error('Error updating profile:', error);
        onShowToast("Failed to update profile", "info");
        setLoading(false);
        return;
      }

      onUpdateAccount({
        phone: editPhone,
        address: editAddress,
        language: editLanguage,
        notifications: editNotifications
      });
      setEditProfileOpen(false);
      onShowToast("Profile updated successfully!", "success");
    } catch (error) {
      console.error('Error updating profile:', error);
      onShowToast("An error occurred", "info");
    } finally {
      setLoading(false);
    }
  };
  
  if (account) {
    return (
      <div>
        <SectionHeading
          eyebrow="Module 02 · customer & shopping cart"
          title="Your reader space"
          description="Manage your profile, track orders, and write reviews."
        />
        <div className="grid gap-6 md:grid-cols-[300px_1fr]">
          <div className="border border-line bg-cream p-6 text-center">
            <div className="mx-auto mb-4 grid h-24 w-24 place-items-center rounded-full bg-moss-soft text-moss">
              <CircleUserRound className="h-12 w-12" />
            </div>
            <h2 className="text-2xl text-ink">{account.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{account.email}</p>
            <Button variant="outline" className="mt-4 w-full" size="sm"><Camera /> Change photo</Button>
          </div>
          <div className="space-y-4">
            <div className="border border-line bg-cream p-5">
              <h3 className="mb-4 text-lg font-semibold text-ink">Quick actions</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button variant="outline" className="justify-start" onClick={onOpenOrders}><Truck /> My orders</Button>
                <Button variant="outline" className="justify-start" onClick={onBrowse}><BookOpen /> Browse books</Button>
              </div>
            </div>
            <div className="border border-line bg-cream p-5">
              <h3 className="mb-4 text-lg font-semibold text-ink">Profile settings</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <p className="font-medium text-ink">Phone</p>
                    <p className="text-sm text-muted-foreground">{account.phone || "Not set"}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setEditProfileOpen(true)}>Edit</Button>
                </div>
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <p className="font-medium text-ink">Address</p>
                    <p className="text-sm text-muted-foreground">{account.address || "Not set"}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setEditProfileOpen(true)}>Edit</Button>
                </div>
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <p className="font-medium text-ink">Language</p>
                    <p className="text-sm text-muted-foreground">{account.language || "English"}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setEditProfileOpen(true)}>Change</Button>
                </div>
                <div className="flex items-center justify-between pb-3">
                  <div>
                    <p className="font-medium text-ink">Notifications</p>
                    <p className="text-sm text-muted-foreground">{account.notifications ? "Enabled" : "Disabled"}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setEditProfileOpen(true)}>Configure</Button>
                </div>
              </div>
            </div>
            <Button variant="destructive" className="w-full" onClick={onSignOut}><LogOut /> Log out</Button>
          </div>
        </div>
        {editProfileOpen && <ModalShell onClose={() => setEditProfileOpen(false)}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Profile settings</p><h2 className="mt-2 text-4xl text-ink">Edit your profile</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Update your personal information and preferences.</p></div><div className="space-y-4"><Input placeholder="Phone number" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} /><Input placeholder="Delivery address" value={editAddress} onChange={(e) => setEditAddress(e.target.value)} /><div><label className="mb-2 block text-sm font-medium text-ink">Language</label><select value={editLanguage} onChange={(e) => setEditLanguage(e.target.value)} className="w-full rounded-md border border-line bg-cream px-3 py-2 text-sm"><option value="English">English</option><option value="Hindi">Hindi</option><option value="Spanish">Spanish</option><option value="French">French</option></select></div><div className="flex items-center gap-3"><input type="checkbox" id="notifications" checked={editNotifications} onChange={(e) => setEditNotifications(e.target.checked)} className="h-4 w-4" /><label htmlFor="notifications" className="text-sm text-ink">Enable notifications</label></div><div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setEditProfileOpen(false)}>Cancel</Button><Button className="flex-1" onClick={handleSaveProfile}>Save changes</Button></div></div></ModalShell>}
      </div>
    );
  }

  return (
    <div>
      <SectionHeading
        eyebrow="Module 02 · customer & shopping cart"
        title="Your reader space"
        description="Create a free account to manage your profile, track orders, and write reviews."
      />
      <div className="border border-line bg-cream p-12 text-center">
        <CircleUserRound className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h2 className="text-3xl text-ink">Create your free account</h2>
        <p className="mt-2 text-sm text-muted-foreground">Sign up to track your orders, write reviews, and manage your reading list.</p>
        <Button className="mt-6" onClick={onLogin}><CircleUserRound /> Sign up or sign in</Button>
      </div>
    </div>
  );
}

function Orders({ orders, account, onLogin, isAdmin = false }: { orders: Order[]; account: AccountProfile | null; onLogin: () => void; isAdmin?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [allOrders, setAllOrders] = useState<Order[]>([]);

  // Load all orders for admin
  useEffect(() => {
    async function loadAllOrders() {
      if (isAdmin) {
        try {
          const adminOrders = await fetchAllOrdersFromSupabase();
          setAllOrders(adminOrders);
        } catch (error) {
          console.error('Error loading all orders:', error);
        }
      }
    }
    
    loadAllOrders();
  }, [isAdmin]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setLoading(true);
    try {
      const success = await updateOrderStatus(orderId, newStatus);
      if (success) {
        // Refresh orders
        const updatedOrders = await fetchAllOrdersFromSupabase();
        setAllOrders(updatedOrders);
      } else {
        alert("Failed to update order status");
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert("Failed to update order status");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentStatusChange = async (orderId: string, newStatus: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('payments')
        .update({ status: newStatus.toLowerCase() })
        .eq('order_id', orderId);

      if (error) {
        console.error('Error updating payment status:', error);
        alert("Failed to update payment status");
      } else {
        // Refresh orders
        const updatedOrders = await fetchAllOrdersFromSupabase();
        setAllOrders(updatedOrders);
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert("Failed to update payment status");
    } finally {
      setLoading(false);
    }
  };

  const displayOrders = isAdmin ? allOrders : orders;

  if (!account && !isAdmin) {
    return (
      <div>
        <SectionHeading
          eyebrow="Module 03 · order, payment & delivery"
          title="Orders & delivery"
          description="See your order history and track deliveries."
        />
        <div className="border border-line bg-cream p-12 text-center">
          <CircleUserRound className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="text-2xl text-ink">Sign in to view your orders</h2>
          <p className="mt-2 text-sm text-muted-foreground">Create a free account to track your orders and manage deliveries.</p>
          <Button className="mt-6" onClick={onLogin}><CircleUserRound /> Create account or sign in</Button>
        </div>
      </div>
    );
  }

  const totalOrders = displayOrders.length;
  const totalSpent = displayOrders.reduce((sum, order) => sum + order.total, 0);
  const onTheWay = displayOrders.filter(o => o.status === "Shipped").length;


  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered": return "bg-moss-soft text-moss";
      case "Shipped": return "bg-sun text-ink";
      case "Out for Delivery": return "bg-sky text-ink";
      case "Confirmed": return "bg-sky text-ink";
      case "Pending": return "bg-terracotta text-cream";
      case "Cancelled": return "bg-destructive text-destructive-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusDotColor = (status: string) => {
    switch (status) {
      case "Delivered": return "bg-moss";
      case "Shipped": return "bg-terracotta";
      case "Out for Delivery": return "bg-sky";
      case "Confirmed": return "bg-sky";
      case "Pending": return "bg-terracotta";
      case "Cancelled": return "bg-destructive";
      default: return "bg-muted-foreground";
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "TBD";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div>
      <SectionHeading
        eyebrow="Module 03 · order, payment & delivery"
        title="Orders & delivery"
        description="See order summaries, choose dummy payment methods, and follow each delivery status."
      />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat icon={ClipboardList} value={String(totalOrders)} label="Total orders" />
        <Stat icon={CreditCard} value={money(totalSpent)} label="Total spent" />
        <Stat icon={Truck} value={String(onTheWay)} label="On the way" />
      </div>
      <div className="overflow-hidden border border-line bg-cream">
        <div className="flex items-center justify-between border-b border-line p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">{isAdmin ? "Admin" : "Recent"} orders</p>
            <h2 className="mt-1 text-2xl text-ink">{isAdmin ? "All orders" : "Order history"}</h2>
          </div>
          {!isAdmin && account && <Badge variant="secondary">Customer: {account.name}</Badge>}
        </div>
        <div className="divide-y divide-line">
          {displayOrders.map((order) => (
            <div key={order.id} className="p-5">
              <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr_1fr_1fr] sm:items-center">
                <div>
                  <p className="font-semibold text-ink">{order.id}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{order.items?.length || 0} items</p>
                  {isAdmin && (order as any).customerName && <p className="mt-1 text-xs text-muted-foreground">Customer: {(order as any).customerName}</p>}
                  {order.trackingNumber && <p className="mt-1 text-xs text-muted-foreground">Tracking: {order.trackingNumber}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">Payment: {order.paymentStatus}</p>
                </div>
                <p className="text-sm text-muted-foreground">{order.orderDate}</p>
                <p className="font-semibold text-ink">{money(order.total)}</p>
                {isAdmin ? (
                  <div className="flex gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      disabled={loading}
                      className="rounded-md border border-line bg-cream px-3 py-1 text-sm"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <select
                      value={order.paymentStatus}
                      onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                      disabled={loading}
                      className="rounded-md border border-line bg-cream px-3 py-1 text-sm"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Successful">Successful</option>
                      <option value="Failed">Failed</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <Badge className={getStatusColor(order.status)}>
                      <span className={`status-dot mr-2 ${getStatusDotColor(order.status)}`} />
                      {order.status}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Payment: {order.paymentStatus}
                    </Badge>
                  </div>
                )}
              </div>
              <div className="mt-4 border-t border-line pt-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-terracotta">Delivery tracking</p>
                <div className="relative flex items-center justify-between gap-4">
                  <div className="absolute top-2 left-2 right-2 h-0.5 bg-line" />
                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <span className="h-4 w-4 rounded-full bg-moss" />
                    <p className="text-xs font-medium text-ink">Order Placed</p>
                    <p className="text-[10px] text-muted-foreground">{formatDate(order.orderDate)}</p>
                  </div>
                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <span className="h-4 w-4 rounded-full bg-terracotta" />
                    <p className="text-xs font-medium text-ink">Shipped</p>
                    <p className="text-[10px] text-muted-foreground">{formatDate(order.shippedDate || "")}</p>
                  </div>
                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <span className="h-4 w-4 rounded-full bg-terracotta" />
                    <p className="text-xs font-medium text-ink">Out for Delivery</p>
                    <p className="text-[10px] text-muted-foreground">{formatDate(order.outForDeliveryDate || "")}</p>
                  </div>
                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <span className="h-4 w-4 rounded-full bg-terracotta" />
                    <p className="text-xs font-medium text-ink">Delivered</p>
                    <p className="text-[10px] text-muted-foreground">{formatDate(order.deliveredDate || "")}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {orders.length === 0 && (
            <div className="py-20 text-center">
              <ClipboardList className="mx-auto mb-3 text-muted-foreground" />
              <p className="font-serif text-2xl">No orders yet</p>
              <p className="mt-2 text-sm text-muted-foreground">Start shopping to see your orders here.</p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-8 border border-line bg-paper-soft p-5">
        <div className="flex items-center gap-3">
          <PackageCheck className="text-moss" />
          <div>
            <p className="font-semibold text-ink">Dummy payment mode enabled</p>
            <p className="text-sm text-muted-foreground">Use Cash on Delivery, UPI, or Card for demonstration. No real charges are made.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomerManagement() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCustomers() {
      try {
        const customerData = await fetchCustomersFromSupabase();
        setCustomers(customerData);
      } catch (error) {
        console.error('Error loading customers:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadCustomers();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-terracotta border-t-transparent"></div>
          <p className="text-muted-foreground">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionHeading 
        eyebrow="Admin desk · customer management" 
        title="Customer management" 
        description="View and manage registered customers." 
      />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat icon={Users} value={String(customers.length)} label="Total customers" />
      </div>
      <div className="overflow-hidden border border-line bg-cream">
        <div className="flex items-center justify-between border-b border-line p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">Registered customers</p>
            <h2 className="mt-1 text-2xl text-ink">All customers</h2>
          </div>
        </div>
        <div className="divide-y divide-line">
          {customers.map((customer) => (
            <div key={customer.id} className="grid gap-3 p-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center">
              <div>
                <p className="font-semibold text-ink">{customer.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{customer.email}</p>
              </div>
              <p className="text-sm text-muted-foreground">{customer.phone || "No phone"}</p>
              <p className="text-sm text-muted-foreground">{customer.address || "No address"}</p>
              <p className="text-xs text-muted-foreground">{new Date(customer.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
          {customers.length === 0 && (
            <div className="py-20 text-center">
              <Users className="mx-auto mb-3 text-muted-foreground" />
              <p className="font-serif text-2xl">No customers yet</p>
              <p className="mt-2 text-sm text-muted-foreground">Customers will appear here when they register.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Inventory({ books, setBooks, authors, categories }: { books: Book[]; setBooks: (books: Book[]) => void; authors: Author[]; categories: Category[] }) {
  const [showForm, setShowForm] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newPrice, setNewPrice] = useState("18");
  const [newIsbn, setNewIsbn] = useState("");
  const [newPublisher, setNewPublisher] = useState("");
  const [newPubDate, setNewPubDate] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState("Literary");
  const [newStock, setNewStock] = useState("5");
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showForm && formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showForm]);
  
  // Toast notification helper
  const showToast = (message: string, type: "success" | "info") => {
    console.log(`[${type.toUpperCase()}] ${message}`);
  };
  
  const updateStock = async (id: number, amount: number) => {
    const book = books.find(b => b.id === id);
    if (!book) return;
    
    const newStock = Math.max(0, book.stock + amount);
    
    try {
      // Update both books and inventory tables
      const { error: booksError } = await supabase
        .from('books')
        .update({ stock: newStock })
        .eq('id', id);

      if (booksError) {
        console.error('Error updating book stock:', booksError);
        showToast("Failed to update stock", "info");
        return;
      }

      const { error: inventoryError } = await supabase
        .from('inventory')
        .update({ quantity_on_hand: newStock })
        .eq('book_id', id);

      if (inventoryError) {
        console.error('Error updating inventory:', inventoryError);
        showToast("Failed to update inventory", "info");
        return;
      }

      // Refresh books from Supabase to ensure consistency
      const updatedBooks = await fetchBooksFromSupabase();
      setBooks(updatedBooks);
      showToast("Stock updated successfully", "success");
    } catch (error) {
      console.error('Error updating stock:', error);
      showToast("Failed to update stock", "info");
    }
  };

  const openEditForm = (book: Book) => {
    setEditBook(book);
    setNewTitle(book.title);
    setNewAuthor(book.author);
    setNewPrice(book.price.toString());
    setNewIsbn(book.isbn);
    setNewPublisher(book.publisher);
    setNewPubDate(book.publicationDate || "");
    setNewDescription(book.description);
    setNewCategory(book.category);
    setNewStock(book.stock.toString());
    setShowForm(true);
  };

  const editBookDetails = async () => {
    if (!editBook || !newTitle.trim() || !newAuthor.trim() || !newIsbn.trim()) return;
    
    setLoading(true);
    try {
      // Find or create author
      let authorId: number;
      const existingAuthor = authors.find(a => a.name.toLowerCase() === newAuthor.trim().toLowerCase());
      
      if (existingAuthor) {
        authorId = existingAuthor.id;
      } else {
        const { data: newAuthorData, error: authorError } = await supabase
          .from('authors')
          .insert({ name: newAuthor.trim(), bio: '' })
          .select()
          .single();

        if (authorError || !newAuthorData) {
          console.error('Error creating author:', authorError);
          authorId = editBook.author_id;
        } else {
          authorId = newAuthorData.id;
        }
      }

      // Find or create category
      let categoryId: number;
      const existingCategory = categories.find(c => c.name.toLowerCase() === newCategory.toLowerCase());
      
      if (existingCategory) {
        categoryId = existingCategory.id;
      } else {
        const { data: newCategoryData, error: categoryError } = await supabase
          .from('categories')
          .insert({ name: newCategory, description: '' })
          .select()
          .single();

        if (categoryError || !newCategoryData) {
          console.error('Error creating category:', categoryError);
          categoryId = editBook.category_id;
        } else {
          categoryId = newCategoryData.id;
        }
      }

      // Update book
      const { error: bookError } = await supabase
        .from('books')
        .update({
          title: newTitle.trim(),
          author_id: authorId,
          category_id: categoryId,
          price: Number(newPrice) || editBook.price,
          stock: Number(newStock) || editBook.stock,
          description: newDescription || editBook.description,
          isbn: newIsbn.trim(),
          publisher: newPublisher.trim() || editBook.publisher,
          publication_date: newPubDate || null
        })
        .eq('id', editBook.id);

      if (bookError) {
        console.error('Error updating book:', bookError);
        showToast("Failed to update book", "info");
        return;
      }

      // Update inventory if stock changed
      const stockDiff = Number(newStock) - editBook.stock;
      if (stockDiff !== 0) {
        await supabase
          .from('inventory')
          .update({ quantity_on_hand: Number(newStock) })
          .eq('book_id', editBook.id);
      }

      // Refresh books from Supabase
      const updatedBooks = await fetchBooksFromSupabase();
      setBooks(updatedBooks);
      showToast("Book updated successfully", "success");
      
      // Reset form
      setEditBook(null);
      setNewTitle(""); 
      setNewAuthor("");
      setNewPrice("18");
      setNewIsbn("");
      setNewPublisher("");
      setNewPubDate("");
      setNewDescription("");
      setNewCategory("Literary");
      setNewStock("5");
      setShowForm(false);
    } catch (error) {
      console.error('Error updating book:', error);
      showToast("Failed to update book", "info");
    } finally {
      setLoading(false);
    }
  };
  
  const deleteBook = async (id: number) => {
    if (!confirm("Are you sure you want to delete this book?")) return;
    
    try {
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting book:', error);
        return;
      }

      setBooks(books.filter((book) => book.id !== id));
    } catch (error) {
      console.error('Error deleting book:', error);
    }
  };
  
  const addBook = async () => {
    if (!newTitle.trim() || !newAuthor.trim() || !newIsbn.trim()) return;
    
    setLoading(true);
    try {
      // Try to add to Supabase first
      // Find or create author
      let authorId: number;
      const existingAuthor = authors.find(a => a.name.toLowerCase() === newAuthor.trim().toLowerCase());
      
      if (existingAuthor) {
        authorId = existingAuthor.id;
      } else {
        const { data: newAuthorData, error: authorError } = await supabase
          .from('authors')
          .insert({ name: newAuthor.trim(), bio: '' })
          .select()
          .single();

        if (authorError || !newAuthorData) {
          console.error('Error creating author:', authorError);
          // Fall back to local mode
          authorId = Math.max(...authors.map(a => a.id), 0) + 1;
        } else {
          authorId = newAuthorData.id;
        }
      }

      // Find or create category
      let categoryId: number;
      const existingCategory = categories.find(c => c.name.toLowerCase() === newCategory.toLowerCase());
      
      if (existingCategory) {
        categoryId = existingCategory.id;
      } else {
        const { data: newCategoryData, error: categoryError } = await supabase
          .from('categories')
          .insert({ name: newCategory, description: '' })
          .select()
          .single();

        if (categoryError || !newCategoryData) {
          console.error('Error creating category:', categoryError);
          // Fall back to local mode
          categoryId = Math.max(...categories.map(c => c.id), 0) + 1;
        } else {
          categoryId = newCategoryData.id;
        }
      }

      // Insert book
      const { data: newBookData, error: bookError } = await supabase
        .from('books')
        .insert({
          title: newTitle.trim(),
          author_id: authorId,
          category_id: categoryId,
          price: Number(newPrice) || 18,
          stock: 5,
          rating: 0,
          cover: "cover-paper",
          description: newDescription || "A new title ready to be discovered.",
          isbn: newIsbn.trim(),
          publisher: newPublisher.trim() || "Unknown Publisher",
          publication_date: newPubDate ? newPubDate : null
        } as any)
        .select(`
          *,
          authors:author_id (name),
          categories:category_id (name)
        `)
        .single();

      if (bookError || !newBookData) {
        console.error('Error creating book:', bookError);
        // Fall back to local mode
        const localBook: Book = {
          id: Math.max(...books.map((book) => book.id)) + 1,
          title: newTitle,
          author: newAuthor,
          category: newCategory,
          price: Number(newPrice) || 18,
          stock: 5,
          rating: 0,
          cover: "cover-paper",
          description: newDescription || "A new title ready to be discovered.",
          isbn: newIsbn,
          publisher: newPublisher || "Unknown Publisher",
          publicationDate: newPubDate || new Date().toISOString().split('T')[0] || "",
          author_id: authorId,
          category_id: categoryId
        };
        setBooks([...books, localBook]);
        setLoading(false);
        // Reset form
        setNewTitle(""); 
        setNewAuthor("");
        setNewPrice("18");
        setNewIsbn("");
        setNewPublisher("");
        setNewPubDate("");
        setNewDescription("");
        setNewCategory("Literary");
        setShowForm(false);
        return;
      }

      // Create inventory record
      const { error: inventoryError } = await supabase
        .from('inventory')
        .insert({
          book_id: newBookData.id,
          quantity_on_hand: 5,
          reserved_quantity: 0,
          reorder_level: 5
        });

      if (inventoryError) {
        console.error('Error creating inventory record:', inventoryError);
      }

      // Add to local state
      const formattedBook: Book = {
        id: newBookData.id,
        title: newBookData.title,
        author: newBookData.authors?.name || newAuthor,
        category: newBookData.categories?.name || newCategory,
        price: newBookData.price,
        stock: newBookData.stock,
        rating: newBookData.rating,
        cover: newBookData.cover,
        description: newBookData.description,
        isbn: newBookData.isbn,
        publisher: newBookData.publisher,
        publicationDate: newBookData.publication_date || '',
        author_id: newBookData.author_id,
        category_id: newBookData.category_id
      };

      setBooks([...books, formattedBook]);
      
      // Reset form
      setNewTitle(""); 
      setNewAuthor("");
      setNewPrice("18");
      setNewIsbn("");
      setNewPublisher("");
      setNewPubDate("");
      setNewDescription("");
      setNewCategory("Literary");
      setShowForm(false);
    } catch (error) {
      console.error('Error adding book:', error);
      // Fall back to local mode
      const localBook: Book = {
        id: Math.max(...books.map((book) => book.id)) + 1,
        title: newTitle,
        author: newAuthor,
        category: newCategory,
        price: Number(newPrice) || 18,
        stock: 5,
        rating: 0,
        cover: "cover-paper",
        description: newDescription || "A new title ready to be discovered.",
        isbn: newIsbn,
        publisher: newPublisher || "Unknown Publisher",
        publicationDate: newPubDate || new Date().toISOString().split('T')[0] || "",
        author_id: Math.max(...authors.map(a => a.id), 0) + 1,
        category_id: Math.max(...categories.map(c => c.id), 0) + 1
      };
      setBooks([...books, localBook]);
      // Reset form
      setNewTitle(""); 
      setNewAuthor("");
      setNewPrice("18");
      setNewIsbn("");
      setNewPublisher("");
      setNewPubDate("");
      setNewDescription("");
      setNewCategory("Literary");
      setShowForm(false);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div>
      <SectionHeading 
        eyebrow="Admin desk · module 01 & 04" 
        title="Inventory dashboard" 
        description="Manage books, authors, categories, reviews, and available stock from one clean table." 
        action={<Button onClick={() => setShowForm(!showForm)}>{showForm ? <X /> : <Plus />} {showForm ? "Close form" : "Add new book"}</Button>} 
      />
      {showForm && (
        <div ref={formRef} className="mb-6 border border-terracotta bg-cream p-5">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">{editBook ? "Edit book" : "New book"}</p>
            <h2 className="mt-1 text-2xl text-ink">{editBook ? "Edit book details" : "Add to catalog"}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Book name" />
            <Input value={newAuthor} onChange={(event) => setNewAuthor(event.target.value)} placeholder="Author" />
            <Input value={newIsbn} onChange={(event) => setNewIsbn(event.target.value)} placeholder="ISBN" />
            <Input value={newPublisher} onChange={(event) => setNewPublisher(event.target.value)} placeholder="Publisher" />
            <Input type="date" value={newPubDate} onChange={(event) => setNewPubDate(event.target.value)} placeholder="Publication Date" />
            <Input type="number" value={newPrice} onChange={(event) => setNewPrice(event.target.value)} placeholder="Price" />
            <Input type="number" value={newStock} onChange={(event) => setNewStock(event.target.value)} placeholder="Stock quantity" />
            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm">
              <option value="Literary">Literary</option>
              <option value="Non-fiction">Non-fiction</option>
              <option value="Science">Science</option>
              <option value="Business">Business</option>
              <option value="Poetry">Poetry</option>
              <option value="Lifestyle">Lifestyle</option>
            </select>
            <Textarea value={newDescription} onChange={(e) => setNewDescription(e.target.value)} placeholder="Description" className="sm:col-span-2" />
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={editBook ? editBookDetails : addBook} disabled={!newTitle.trim() || !newAuthor.trim() || !newIsbn.trim() || loading}>
              {loading ? "Saving..." : <><Check /> {editBook ? "Update book" : "Save book"}</>}
            </Button>
            {editBook && (
              <Button variant="outline" onClick={() => { setEditBook(null); setShowForm(false); }}>
                Cancel
              </Button>
            )}
          </div>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Boxes} value={String(books.length)} label="Total books" />
        <Stat icon={PackageCheck} value={String(books.filter(b => b.stock < 5).length)} label="Low stock" />
        <Stat icon={BookOpen} value={String(books.reduce((sum, b) => sum + b.stock, 0))} label="Total stock" />
      </div>
      <div className="mt-6 overflow-hidden border border-line bg-cream">
        <div className="flex items-center justify-between border-b border-line p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">Book inventory</p>
            <h2 className="mt-1 text-2xl text-ink">All books</h2>
          </div>
        </div>
        <div className="divide-y divide-line">
          {books.map((book) => (
            <div key={book.id} className="grid gap-3 p-5 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center">
              <div>
                <p className="font-semibold text-ink">{book.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{book.author} · {book.isbn}</p>
              </div>
              <p className="text-sm text-muted-foreground">{book.stock} in stock</p>
              <p className="font-semibold text-ink">{money(book.price)}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => updateStock(book.id, 1)}>+</Button>
                <Button variant="outline" size="sm" onClick={() => updateStock(book.id, -1)}>-</Button>
                <Button variant="secondary" size="sm" onClick={() => openEditForm(book)}>Edit</Button>
                <Button variant="destructive" size="sm" onClick={() => deleteBook(book.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReviewsModule({ reviews, books, onAddReview, account, onLogin }: { reviews: Review[]; books: Book[]; onAddReview: (review: Omit<Review, "id" | "date">) => void; account: AccountProfile | null; onLogin: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const isAdmin = account?.email === 'veermomaya49@gmail.com';

  const averageRating = reviews.length > 0 ? (reviews.reduce((sum: number, r: Review) => sum + r.rating, 0) / reviews.length).toFixed(1) : "0.0";

  const submitReview = () => {
    if (!selectedBookId || !comment.trim()) return;
    const book = books.find(b => b.id === selectedBookId);
    if (!book) return;

    onAddReview({
      bookId: selectedBookId,
      customerId: account?.id || "guest",
      customerName: account?.name || "Guest",
      rating,
      comment: comment.trim()
    });

    setSelectedBookId(null);
    setRating(5);
    setComment("");
    setShowForm(false);
  };

  const deleteReview = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;
    
    try {
      const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId);

      if (error) {
        console.error('Error deleting review:', error);
        alert("Failed to delete review");
      } else {
        // Refresh reviews by reloading from Supabase
        const updatedReviews = await fetchReviewsFromSupabase();
        // Note: This would need to be passed as a prop to update parent state
        window.location.reload();
      }
    } catch (error) {
      console.error('Error deleting review:', error);
      alert("Failed to delete review");
    }
  };

  return (
    <div>
      <SectionHeading
        eyebrow="Module 04 · reviews"
        title="What readers say"
        description="Browse customer reviews and share your thoughts on books you've read."
        action={
          <div className="flex items-center gap-3">
            <Badge variant="secondary">{averageRating} average rating</Badge>
            {account ? (
              <Button size="sm" onClick={() => setShowForm(!showForm)}>
                {showForm ? <X /> : <Plus />} {showForm ? "Cancel" : "Add review"}
              </Button>
            ) : (
              <Button size="sm" onClick={onLogin}><CircleUserRound /> Sign in to review</Button>
            )}
          </div>
        }
      />
      {showForm && account && (
        <div className="mb-6 border border-terracotta bg-cream p-5">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">New review</p>
            <h2 className="mt-1 text-2xl text-ink">Share your thoughts</h2>
          </div>
          <div className="space-y-4">
            <select
              value={selectedBookId || ""}
              onChange={(e) => setSelectedBookId(Number(e.target.value))}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm"
            >
              <option value="">Select a book</option>
              {books.map(book => (
                <option key={book.id} value={book.id}>{book.title}</option>
              ))}
            </select>
            <div>
              <label className="mb-2 block text-sm font-medium text-ink">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="text-2xl"
                  >
                    <Star className={star <= rating ? "fill-sun text-sun" : "text-muted-foreground"} />
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your review..."
            />
            <Button onClick={submitReview} disabled={!selectedBookId || !comment.trim()}>
              Submit review
            </Button>
          </div>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {reviews.map((review) => {
          const book = books.find(b => b.id === review.bookId);
          return (
            <div key={review.id} className="border-t-2 border-ink bg-cream p-5">
              <div className="mb-4 flex justify-between gap-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className={star <= review.rating ? "fill-sun text-sun" : "text-muted-foreground"} />
                  ))}
                </div>
                {isAdmin && (
                  <Button variant="ghost" size="sm" onClick={() => deleteReview(review.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
              <p className="font-serif text-xl leading-snug text-ink">{review.comment}</p>
              <p className="mt-5 text-xs uppercase tracking-wider text-muted-foreground">{review.customerName} · {book?.title || "Unknown"}</p>
            </div>
          );
        })}
        {reviews.length === 0 && (
          <div className="col-span-3 py-20 text-center">
            <Star className="mx-auto mb-3 text-muted-foreground" />
            <p className="font-serif text-2xl">No reviews yet</p>
            <p className="mt-2 text-sm text-muted-foreground">Be the first to review a book!</p>
          </div>
        )}
      </div>
    </div>
  );
}

function BookDetails({ book, reviews, onClose, onAdd, account, onLogin, onAddReview }: { book: Book; reviews: Review[]; onClose: () => void; onAdd: () => void; account: AccountProfile | null; onLogin: () => void; onAddReview: (review: Omit<Review, "id" | "date">) => void }) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  
  const handleAddToCart = () => {
    if (!account) {
      onLogin();
      return;
    }
    onAdd();
  };

  const bookReviews = reviews.filter(r => {
    console.log('Comparing:', r.bookId, 'with', book.id, 'Match:', r.bookId === book.id);
    return r.bookId === book.id;
  });
  console.log('Book ID:', book.id, 'Book Reviews:', bookReviews, 'All Reviews:', reviews);
  const averageRating = bookReviews.length > 0 ? (bookReviews.reduce((sum, r) => sum + r.rating, 0) / bookReviews.length).toFixed(1) : book.rating.toFixed(1);

  const submitReview = () => {
    if (!comment.trim()) return;
    
    onAddReview({
      bookId: book.id,
      customerId: account?.id || "guest",
      customerName: account?.name || "Guest",
      rating,
      comment: comment.trim()
    });

    setRating(5);
    setComment("");
    setShowReviewForm(false);
  };

  return (
    <ModalShell onClose={onClose} wide>
      <div className="grid gap-7 sm:grid-cols-[.8fr_1.2fr] sm:items-center">
        <div className={`${book.cover} flex aspect-[3/4] items-end justify-between p-6 text-cream`}>
          <BookOpen className="h-10 w-10 opacity-60" />
          <span className="text-right font-serif text-2xl leading-tight">{book.title}</span>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">{book.category} · Book #{String(book.id).padStart(3, "0")}</p>
          <h2 className="mt-2 text-4xl leading-none text-ink">{book.title}</h2>
          <p className="mt-3 text-sm text-muted-foreground">Written by {book.author}</p>
          <div className="mt-5 flex items-center gap-3">
            <span className="flex items-center gap-1 text-sm font-semibold">
              <Star className="h-4 w-4 fill-sun text-sun" /> {averageRating} / 5
            </span>
            <span className="text-sm text-muted-foreground">· {bookReviews.length} reviews</span>
          </div>
          <p className="mt-6 text-sm leading-6 text-muted-foreground">{book.description}</p>
          <div className="mt-4 text-sm text-muted-foreground">
            <p>ISBN: {book.isbn}</p>
            <p>Publisher: {book.publisher}</p>
            <p>Published: {book.publicationDate}</p>
          </div>
          <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
            <span className="font-serif text-3xl text-ink">{money(book.price)}</span>
            <Button disabled={book.stock === 0} onClick={handleAddToCart}>
              {book.stock === 0 ? "Out of stock" : <><ShoppingBag /> Add to cart</>}
            </Button>
          </div>
          
          {/* Reviews Section */}
          <div className="mt-8 border-t border-line pt-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Reviews</p>
              {account ? (
                <Button size="sm" variant="outline" onClick={() => setShowReviewForm(!showReviewForm)}>
                  {showReviewForm ? <X /> : <Plus />} {showReviewForm ? "Cancel" : "Add review"}
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={onLogin}><CircleUserRound /> Sign in to review</Button>
              )}
            </div>
            
            {showReviewForm && account && (
              <div className="mb-4 border border-terracotta bg-cream p-4">
                <div className="mb-3">
                  <label className="mb-2 block text-sm font-medium text-ink">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        className="text-2xl"
                      >
                        <Star className={star <= rating ? "fill-sun text-sun" : "text-muted-foreground"} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your review..."
                  className="mb-3 w-full rounded-md border border-line bg-paper px-3 py-2 text-sm"
                  rows={3}
                />
                <Button onClick={submitReview} disabled={!comment.trim()} size="sm">
                  Submit review
                </Button>
              </div>
            )}
            
            <div className="space-y-3">
              {bookReviews.length > 0 ? (
                bookReviews.map((review) => (
                  <div key={review.id} className="border-t border-line pt-3">
                    <div className="mb-1 flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className={star <= review.rating ? "h-3 w-3 fill-sun text-sun" : "h-3 w-3 text-muted-foreground"} />
                      ))}
                    </div>
                    <p className="text-sm text-ink">{review.comment}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{review.customerName} · {review.date}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No reviews yet. Be the first to review!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

function CartDrawer({ details, total, onClose, onChange, onCheckout }: { details: (CartLine & { book: Book })[]; total: number; onClose: () => void; onChange: (id: number, amount: number) => void; onCheckout: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-ink/35">
      <div className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between border-b border-line pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Your bag</p>
            <h2 className="mt-1 text-3xl text-ink">Shopping cart</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close cart">
            <X />
          </Button>
        </div>
        <div className="flex-1 divide-y divide-line overflow-y-auto">
          {details.length ? details.map(({ book, quantity }) => (
            <div key={book.id} className="flex gap-4 py-5">
              <div className={`${book.cover} grid h-20 w-16 shrink-0 place-items-center text-cream`}>
                <BookOpen className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{book.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{money(book.price)}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Button variant="outline" size="icon" aria-label={`Decrease ${book.title}`} onClick={() => onChange(book.id, -1)}>
                    <Minus />
                  </Button>
                  <span className="w-5 text-center text-sm">{quantity}</span>
                  <Button variant="outline" size="icon" aria-label={`Increase ${book.title}`} onClick={() => onChange(book.id, 1)}>
                    <Plus />
                  </Button>
                </div>
              </div>
              <p className="font-semibold text-ink">{money(book.price * quantity)}</p>
            </div>
          )) : (
            <div className="py-20 text-center">
              <ShoppingBag className="mx-auto mb-4 text-muted-foreground" />
              <p className="font-serif text-2xl">Your cart is empty</p>
            </div>
          )}
        </div>
        <div className="border-t border-line pt-5">
          <div className="mb-4 flex justify-between text-lg">
            <span className="text-muted-foreground">Total</span>
            <span className="font-semibold text-ink">{money(total)}</span>
          </div>
          <Button className="w-full" disabled={!details.length} onClick={onCheckout}>
            Proceed to checkout <ArrowRight />
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">Dummy payment · no real charge</p>
        </div>
      </div>
    </div>
  );
}

const ADMIN_EMAIL = "veermomaya49@gmail.com";
const ADMIN_PASSWORD = import.meta.env["VITE_ADMIN_PASSWORD"];

if (!ADMIN_PASSWORD) {
  console.warn("VITE_ADMIN_PASSWORD is not set. Admin login will not work properly.");
}

function AccountDialog({ account, onClose, onAuthenticated, onSignedOut, forceAdminMode = false }: { account: AccountProfile | null; onClose: () => void; onAuthenticated: (profile: AccountProfile, isAdmin: boolean) => void; onSignedOut: () => void; forceAdminMode?: boolean }) {
  const [adminMode, setAdminMode] = useState(forceAdminMode);
  const [signInMode, setSignInMode] = useState(false);
  const [verificationMode, setVerificationMode] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingUserId, setPendingUserId] = useState("");
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [language, setLanguage] = useState("English");
  const [notifications, setNotifications] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignUp = async () => {
    setMessage(null);
    if (!email.trim() || !password || !name.trim() || !phone.trim()) {
      setMessage({ type: "error", text: "Please enter your name, email, phone, and password." });
      return;
    }
    if (password !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }
    
    setBusy(true);
    try {
      // Sign up with Supabase with email confirmation
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            name: name.trim(),
            phone: phone.trim()
          },
          emailRedirectTo: window.location.origin
        }
      });

      if (authError) {
        setMessage({ type: "error", text: authError.message });
        setBusy(false);
        return;
      }

      if (authData.user) {
        // Create profile in profiles table
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            email: email.trim(),
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            language: language,
            notifications: notifications
          } as any);

        if (profileError) {
          console.error('Error creating profile:', profileError);
          // Don't fail the sign-up process if profile creation fails due to RLS
          // The profile will be created when the user signs in
        }

        // Show verification popup
        setPendingEmail(email.trim());
        setPendingUserId(authData.user.id);
        setVerificationMode(true);
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred during sign up." });
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = async () => {
    setMessage(null);
    if (!email.trim() || !password) {
      setMessage({ type: "error", text: "Please enter your email and password." });
      return;
    }
    
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password
      });

      if (error) {
        setMessage({ type: "error", text: error.message });
        setBusy(false);
        return;
      }

      if (data.user) {
        // Fetch user profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        // If profile doesn't exist, create it
        if (profileError && profileError.code === 'PGRST116') {
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              email: data.user.email || email.trim(),
              name: data.user.user_metadata?.['name'] || 'User',
              phone: data.user.user_metadata?.['phone'] || null
            });

          if (insertError) {
            console.error('Error creating profile during sign-in:', insertError);
          }
        } else if (profileError) {
          console.error('Error fetching profile:', profileError);
        }

        // Fetch profile again (in case it was just created)
        const { data: finalProfileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        const profile: AccountProfile = {
          id: data.user.id,
          name: (finalProfileData as any)?.['name'] || data.user.user_metadata?.['name'] || 'User',
          email: data.user.email || email.trim(),
          phone: (finalProfileData as any)?.['phone'] || data.user.user_metadata?.['phone'] || null,
          address: (finalProfileData as any)?.['address'] || undefined,
          language: (finalProfileData as any)?.['language'] || 'English',
          notifications: (finalProfileData as any)?.['notifications'] || false
        };

        onAuthenticated(profile, false);
        onClose();
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred during sign in." });
    } finally {
      setBusy(false);
    }
  };

  const submitStep1 = () => {
    setMessage(null);
    if (!email.trim() || !password || !name.trim() || !phone.trim()) {
      setMessage({ type: "error", text: "Please enter your name, email, phone, and password." });
      return;
    }
    if (password !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }
    setStep(2);
  };

  const submitStep2 = async () => {
    setMessage(null);
    if (!address.trim()) {
      setMessage({ type: "error", text: "Please enter your address." });
      return;
    }
    
    setBusy(true);
    try {
      // Sign up with Supabase with email confirmation
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            name: name.trim(),
            phone: phone.trim()
          },
          emailRedirectTo: window.location.origin
        }
      });

      if (authError) {
        setMessage({ type: "error", text: authError.message });
        setBusy(false);
        return;
      }

      if (authData.user) {
        // Create profile in profiles table with all data
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            email: email.trim(),
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            language: language,
            notifications: notifications
          } as any);

        if (profileError) {
          console.error('Error creating profile:', profileError);
          // Don't fail the sign-up process if profile creation fails due to RLS
        }

        // Show verification popup
        setPendingEmail(email.trim());
        setPendingUserId(authData.user.id);
        setVerificationMode(true);
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred during sign up." });
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    setMessage(null);
    if (adminMode) {
      // Use real Supabase authentication for admin
      if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
        setMessage({ type: "error", text: "This email is not allowed to access the admin dashboard." });
        return;
      }
      if (!ADMIN_PASSWORD) {
        setMessage({ type: "error", text: "Admin password is not configured. Please set VITE_ADMIN_PASSWORD environment variable." });
        return;
      }
      if (password !== ADMIN_PASSWORD) {
        setMessage({ type: "error", text: "Invalid password." });
        return;
      }
      
      setBusy(true);
      try {
        // Sign in with Supabase using admin credentials
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password
        });

        if (error) {
          setMessage({ type: "error", text: error.message });
          setBusy(false);
          return;
        }

        if (data.user) {
          console.log('Admin sign-in successful, user ID:', data.user.id);
          
          // Fetch or create admin profile
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profileError && profileError.code === 'PGRST116') {
            // Create admin profile if it doesn't exist
            await supabase
              .from('profiles')
              .insert({
                id: data.user.id,
                email: data.user.email || email.trim(),
                name: 'Admin',
                phone: null
              });
          }

          const profile: AccountProfile = {
            id: data.user.id,
            name: 'Admin',
            email: data.user.email || email.trim(),
            phone: null,
            address: undefined,
            language: 'English',
            notifications: false
          };

          console.log('Calling onAuthenticated with admin=true');
          onAuthenticated(profile, true);
          onClose();
        }
      } catch (error) {
        setMessage({ type: "error", text: "An error occurred during admin sign in." });
      } finally {
        setBusy(false);
      }
    } else {
      await handleSignIn();
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      onSignedOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (account) {
    return <ModalShell onClose={onClose}><div className="py-4"><span className="grid h-14 w-14 place-items-center rounded-full bg-moss-soft text-moss"><CircleUserRound className="h-7 w-7" /></span><h2 className="mt-4 text-4xl text-ink">{account.name}</h2><p className="mt-1 text-sm text-muted-foreground">{account.email}</p>{account.phone && <p className="mt-1 text-sm text-muted-foreground">{account.phone}</p>}{account.address && <p className="mt-1 text-sm text-muted-foreground">{account.address}</p>}<div className="mt-6 flex gap-3"><Button variant="outline" onClick={signOut}><LogOut /> Sign out</Button><Button onClick={onClose}>Continue browsing <ArrowRight /></Button></div></div></ModalShell>;
  }

  if (verificationMode) {
    return <ModalShell onClose={onClose}><div className="py-8 text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-blue-100 text-blue-600"><Mail className="h-10 w-10" /></span><h2 className="mt-6 text-3xl text-ink">Verify your email</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">We've sent a verification email to <span className="font-semibold text-ink">{pendingEmail}</span>. Please check your inbox and click the verification link to continue.</p><div className="mt-6 space-y-3"><Button className="w-full" onClick={async () => { setVerificationMode(false); setSignInMode(true); setEmail(pendingEmail); }}>I've verified my email - Sign in</Button><Button variant="outline" className="w-full" onClick={() => { setVerificationMode(false); setSignInMode(true); }}>Sign in instead</Button></div></div></ModalShell>;
  }

  if (adminMode) {
    return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Admin access</p><h2 className="mt-2 text-4xl text-ink">Admin sign in</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Sign in to access the admin dashboard and manage inventory.</p></div><div className="space-y-4"><Input placeholder="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /><div className="relative"><Input placeholder="Password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div>{message && <p className={`text-sm ${message.type === "error" ? "text-destructive" : "text-moss"}`}>{message.text}</p>}<Button className="w-full" disabled={busy} onClick={() => void submit()}>{busy ? "Please wait…" : "Sign in"} <ArrowRight /></Button></div><div className="mt-6 space-y-2 text-center text-sm text-muted-foreground"><div><Button variant="link" className="px-1" onClick={() => { setAdminMode(false); setMessage(null); setStep(1); }}><ShieldCheck className="h-3.5 w-3.5" /> Back to customer login</Button></div></div></ModalShell>;
  }

  if (signInMode) {
    return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Customer account</p><h2 className="mt-2 text-4xl text-ink">Sign in</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Welcome back! Please sign in to your account.</p></div><div className="space-y-4"><Input placeholder="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /><div className="relative"><Input placeholder="Password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void handleSignIn(); }} /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div>{message && <p className={`text-sm ${message.type === "error" ? "text-destructive" : "text-moss"}`}>{message.text}</p>}<Button className="w-full" disabled={busy} onClick={() => void handleSignIn()}>{busy ? "Please wait…" : "Sign in"} <ArrowRight /></Button></div><div className="mt-6 space-y-2 text-center text-sm text-muted-foreground"><div><Button variant="link" className="px-1" onClick={() => { setSignInMode(false); setMessage(null); setStep(1); }}>Don't have an account? Sign up</Button></div></div></ModalShell>;
  }

  return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Customer account</p><h2 className="mt-2 text-4xl text-ink">Create your account</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Step {step} of 2</p></div>
    {step === 1 ? (
      <div className="space-y-4">
        <Input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input placeholder="Phone number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <div className="relative"><Input placeholder="Password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div>
        <div className="relative"><Input placeholder="Confirm password" type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void submitStep1(); }} /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div>
        {message && <p className={`text-sm ${message.type === "error" ? "text-destructive" : "text-moss"}`}>{message.text}</p>}
        <Button className="w-full" disabled={busy} onClick={() => void submitStep1()}>{busy ? "Please wait…" : "Continue"} <ArrowRight /></Button>
      </div>
    ) : (
      <div className="space-y-4">
        <Input placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
        <div>
          <label className="mb-2 block text-sm font-medium text-ink">Language</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full rounded-md border border-line bg-cream px-3 py-2 text-sm">
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
          </select>
        </div>
        <div className="flex items-center gap-3">
          <input type="checkbox" id="notifications" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} className="h-4 w-4" />
          <label htmlFor="notifications" className="text-sm text-ink">Enable notifications</label>
        </div>
        {message && <p className={`text-sm ${message.type === "error" ? "text-destructive" : "text-moss"}`}>{message.text}</p>}
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
          <Button className="flex-1" disabled={busy} onClick={() => void submitStep2()}>{busy ? "Please wait…" : "Sign up"} <ArrowRight /></Button>
        </div>
      </div>
    )}
    <div className="mt-6 space-y-2 text-center text-sm text-muted-foreground">
      <div><Button variant="link" className="px-1" onClick={() => { setSignInMode(true); setMessage(null); setStep(1); }}>Already have an account? Sign in</Button></div>
    </div>
  </ModalShell>;
}

function CheckoutDialog({ total, onClose, onComplete, account }: { total: number; onClose: () => void; onComplete: (deliveryDetails: { paymentMethod: string; fullName: string; address: string }) => void; account: AccountProfile | null }) { 
  const [payment, setPayment] = useState("Cash on Delivery");
  const [fullName, setFullName] = useState(account?.name || "");
  const [phone, setPhone] = useState(account?.phone || "");
  const [address, setAddress] = useState(account?.address || "");
  const [cardNumber, setCardNumber] = useState(account?.cardNumber || "");
  const [cardExpiry, setCardExpiry] = useState(account?.cardExpiry || "");
  const [cardCvv, setCardCvv] = useState(account?.cardCvv || "");
  const [upiId, setUpiId] = useState(account?.upiId || "");
  const [upiApp, setUpiApp] = useState(account?.upiApp || "GPay");
  const [upiSubOption, setUpiSubOption] = useState<"netbanking" | "upiId" | "apps">("upiId");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCardCvv, setShowCardCvv] = useState(false);
  
  // Auto-fill dummy card details when Card payment is selected
  const handlePaymentChange = (method: string) => {
    setPayment(method);
    if (method === "Card" && !cardNumber) {
      setCardNumber("4242 4242 4242 4242");
      setCardExpiry("12/28");
      setCardCvv("123");
    }
  };
  
  // Auto-generate UPI ID when UPI ID sub-option is selected
  const handleUpiSubOptionChange = (option: "netbanking" | "upiId" | "apps") => {
    setUpiSubOption(option);
    if (option === "upiId" && account && !upiId) {
      const nameParts = account.name.trim().split(" ");
      const upiName = nameParts.join("").toLowerCase();
      setUpiId(`${upiName}@okicicibank`);
    }
  };
  
  const handlePlaceOrder = () => {
    if (!fullName.trim() || !address.trim()) {
      alert("Please fill in delivery details");
      return;
    }
    
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onComplete({
        paymentMethod: payment,
        fullName: fullName.trim(),
        address: address.trim()
      });
    }, 2000);
  };
  
  return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Checkout · demo mode</p><h2 className="mt-2 text-4xl text-ink">Ready to order?</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Add a delivery address and choose a payment method. Nothing will be charged.</p></div><div className="space-y-4"><Input placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} /><Input placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} /><Input placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} /><div><label className="mb-2 block text-sm font-medium text-ink">Payment method</label><div className="grid gap-2 sm:grid-cols-3">{["Cash on Delivery", "UPI", "Card"].map((method) => <button key={method} onClick={() => handlePaymentChange(method)} className={`border p-3 text-left text-sm transition-colors ${payment === method ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}><CreditCard className="mb-2 h-4 w-4" />{method}</button>)}</div></div>{payment === "Card" && <div className="space-y-3 border-t border-line pt-4"><Input placeholder="Card number" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} /><Input placeholder="MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} /><div className="relative"><Input placeholder="CVV" type={showCardCvv ? "text" : "password"} value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} /><Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowCardCvv(!showCardCvv)}>{showCardCvv ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div></div>}{payment === "UPI" && <div className="space-y-3 border-t border-line pt-4"><div className="flex gap-3"><button onClick={() => handleUpiSubOptionChange("netbanking")} className={`flex-1 border p-3 text-sm transition-colors ${upiSubOption === "netbanking" ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}>Netbanking</button><button onClick={() => handleUpiSubOptionChange("upiId")} className={`flex-1 border p-3 text-sm transition-colors ${upiSubOption === "upiId" ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}>UPI ID</button><button onClick={() => handleUpiSubOptionChange("apps")} className={`flex-1 border p-3 text-sm transition-colors ${upiSubOption === "apps" ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}>Apps</button></div>{upiSubOption === "netbanking" && <Input placeholder="Bank name" />}{upiSubOption === "upiId" && <Input placeholder="UPI ID" value={upiId} onChange={(e) => setUpiId(e.target.value)} />}{upiSubOption === "apps" && <><select value={upiApp} onChange={(e) => setUpiApp(e.target.value)} className="w-full rounded-md border border-line bg-cream px-3 py-2 text-sm"><option value="GPay">Google Pay</option><option value="PhonePe">PhonePe</option><option value="Paytm">Paytm</option><option value="Navi">Navi</option></select><Input placeholder="UPI ID" value={upiId} onChange={(e) => setUpiId(e.target.value)} className="mt-3" /></>}</div>}<div className="mt-5 flex items-center justify-between border-t border-line pt-5"><span className="text-muted-foreground">Order total</span><span className="font-serif text-3xl text-ink">{money(total)}</span></div><Button className="w-full" disabled={isProcessing} onClick={handlePlaceOrder}>{isProcessing ? "Processing payment..." : <><Check /> Place order with {payment}</>}</Button></div></ModalShell>; }

function OrderConfirmation({ onClose, orderId, onTrackOrder }: { onClose: () => void; orderId: string; onTrackOrder: () => void }) { 
  const [showConfetti, setShowConfetti] = useState(true);
  
  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);
  
  return <ModalShell onClose={onClose}><div className="py-8 text-center relative">{showConfetti && <div className="absolute inset-0 pointer-events-none overflow-hidden"><div className="absolute top-0 left-1/4 animate-bounce" style={{ animationDelay: '0s' }}>🎉</div><div className="absolute top-4 right-1/4 animate-bounce" style={{ animationDelay: '0.2s' }}>🎊</div><div className="absolute top-8 left-1/3 animate-bounce" style={{ animationDelay: '0.4s' }}>✨</div><div className="absolute top-2 right-1/3 animate-bounce" style={{ animationDelay: '0.6s' }}>🎈</div><div className="absolute top-12 left-1/2 animate-bounce" style={{ animationDelay: '0.8s' }}>🎉</div><div className="absolute top-6 right-1/2 animate-bounce" style={{ animationDelay: '1s' }}>🎊</div></div>}<span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-blue-100 text-blue-600"><Check className="h-10 w-10" /></span><p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Payment done</p><h2 className="mt-2 text-4xl text-ink">Order placed successful!</h2><p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">Your order <strong className="text-ink">{orderId}</strong> is confirmed. We'll move it to Processing shortly.</p><div className="mt-7 border border-line bg-paper-soft p-4 text-left"><div className="flex justify-between text-sm"><span className="text-muted-foreground">Payment</span><span className="font-semibold text-blue-600">Successful</span></div><div className="mt-3 flex justify-between text-sm"><span className="text-muted-foreground">Delivery</span><span className="font-semibold text-ink">Order Placed</span></div></div><Button className="mt-6" onClick={onTrackOrder}><Truck /> Track order</Button></div></ModalShell>; }