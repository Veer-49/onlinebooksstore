import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import logo from "../assets/logo.png";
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
  LayoutDashboard,
  LogOut,
  Menu,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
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
};

type CartLine = { bookId: number; quantity: number };
type Module = "home" | "books" | "customers" | "orders" | "inventory" | "reviews";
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
  id: number;
  bookId: number;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
};

const initialBooks: Book[] = [
  { id: 1, title: "The Quiet Archive", author: "Mira Sen", category: "Literary", price: 18.5, stock: 12, rating: 4.8, cover: "cover-red", description: "A tender novel about memory, family, and the stories we keep in ordinary places.", isbn: "978-0-123456-78-9", publisher: "Quiet Press", publicationDate: "2024-03-15" },
  { id: 2, title: "Field Notes for Tomorrow", author: "Jon Bell", category: "Non-fiction", price: 24, stock: 7, rating: 4.6, cover: "cover-moss", description: "A practical and optimistic collection of ideas for building a more thoughtful future.", isbn: "978-0-987654-32-1", publisher: "Future Books", publicationDate: "2024-01-20" },
  { id: 3, title: "An Atlas of Small Stars", author: "Nadia Okafor", category: "Science", price: 21.75, stock: 0, rating: 4.9, cover: "cover-ink", description: "A visual guide to the night sky, full of approachable science and wonder.", isbn: "978-1-234567-89-0", publisher: "Starlight Publishing", publicationDate: "2024-05-10" },
  { id: 4, title: "The Art of Starting", author: "Eli Moreno", category: "Business", price: 16, stock: 18, rating: 4.5, cover: "cover-sky", description: "Clear, encouraging lessons for turning a good idea into a first useful step.", isbn: "978-0-555555-55-5", publisher: "Start Press", publicationDate: "2023-11-30" },
  { id: 5, title: "Garden After Rain", author: "Rhea Thomas", category: "Poetry", price: 14.25, stock: 4, rating: 4.7, cover: "cover-sun", description: "Short poems about growth, weather, and the quiet bravery of beginning again.", isbn: "978-0-777777-77-7", publisher: "Garden Poetry", publicationDate: "2024-02-28" },
  { id: 6, title: "A Beginner's Kitchen", author: "Sami Patel", category: "Lifestyle", price: 29, stock: 9, rating: 4.4, cover: "cover-paper", description: "Simple recipes and kitchen confidence for busy people cooking at home.", isbn: "978-0-999999-99-9", publisher: "Cook Books Ltd", publicationDate: "2024-04-05" },
  { id: 7, title: "Digital Minimalism", author: "Cal Newport", category: "Non-fiction", price: 22.5, stock: 15, rating: 4.7, cover: "cover-red", description: "A philosophy of technology use in a digital age that promotes focus and deep work.", isbn: "978-0-525-55372-9", publisher: "Portfolio", publicationDate: "2024-01-15" },
  { id: 8, title: "The Midnight Library", author: "Matt Haig", category: "Literary", price: 19.99, stock: 8, rating: 4.6, cover: "cover-moss", description: "A dazzling novel about all the choices that go into a life well lived.", isbn: "978-0-525-55947-4", publisher: "Viking", publicationDate: "2024-03-01" },
  { id: 9, title: "Atomic Habits", author: "James Clear", category: "Business", price: 17.5, stock: 20, rating: 4.9, cover: "cover-ink", description: "An easy and proven way to build good habits and break bad ones.", isbn: "978-0-7352-1129-2", publisher: "Avery", publicationDate: "2023-12-10" },
  { id: 10, title: "Cosmos", author: "Carl Sagan", category: "Science", price: 25, stock: 5, rating: 4.8, cover: "cover-sky", description: "A journey through the universe that explores the connection between humanity and the cosmos.", isbn: "978-0-345-39180-3", publisher: "Ballantine Books", publicationDate: "2024-02-20" },
  { id: 11, title: "The Alchemist", author: "Paulo Coelho", category: "Literary", price: 15.5, stock: 12, rating: 4.5, cover: "cover-sun", description: "A magical story about following your dreams and listening to your heart.", isbn: "978-0-06-231500-7", publisher: "HarperOne", publicationDate: "2024-01-25" },
  { id: 12, title: "Thinking, Fast and Slow", author: "Daniel Kahneman", category: "Science", price: 28, stock: 6, rating: 4.7, cover: "cover-paper", description: "A groundbreaking tour of the mind that explains the two systems that drive the way we think.", isbn: "978-0-374-53355-5", publisher: "Farrar, Straus and Giroux", publicationDate: "2024-04-15" },
  { id: 13, title: "Sapiens", author: "Yuval Noah Harari", category: "Non-fiction", price: 23.5, stock: 10, rating: 4.8, cover: "cover-red", description: "A brief history of humankind that explores how biology and history have defined us.", isbn: "978-0-06-231609-7", publisher: "Harper", publicationDate: "2024-03-05" },
  { id: 14, title: "The Power of Now", author: "Eckhart Tolle", category: "Lifestyle", price: 16.99, stock: 14, rating: 4.6, cover: "cover-moss", description: "A guide to spiritual enlightenment that teaches living in the present moment.", isbn: "978-1-57731-480-6", publisher: "New World Library", publicationDate: "2024-02-10" },
  { id: 15, title: "Deep Work", author: "Cal Newport", category: "Business", price: 18.99, stock: 11, rating: 4.7, cover: "cover-ink", description: "Rules for focused success in a distracted world that emphasizes the value of deep work.", isbn: "978-0-316-53825-0", publisher: "Grand Central Publishing", publicationDate: "2024-01-30" },
  { id: 16, title: "Milk and Honey", author: "Rupi Kaur", category: "Poetry", price: 13.5, stock: 7, rating: 4.4, cover: "cover-sky", description: "A collection of poetry about love, loss, trauma, abuse, healing, and femininity.", isbn: "978-1-250-11586-9", publisher: "Andrews McMeel Publishing", publicationDate: "2024-03-20" },
];

const initialAuthors: Author[] = [
  { id: 1, name: "Mira Sen", bio: "Award-winning literary fiction author" },
  { id: 2, name: "Jon Bell", bio: "Non-fiction writer and futurist" },
  { id: 3, name: "Nadia Okafor", bio: "Science communicator and astronomer" },
  { id: 4, name: "Eli Moreno", bio: "Business consultant and author" },
  { id: 5, name: "Rhea Thomas", bio: "Poet and creative writing teacher" },
  { id: 6, name: "Sami Patel", bio: "Chef and cookbook author" },
];

const initialCategories: Category[] = [
  { id: 1, name: "Literary", description: "Fiction and literary works" },
  { id: 2, name: "Non-fiction", description: "Non-fiction and educational" },
  { id: 3, name: "Science", description: "Scientific and technical books" },
  { id: 4, name: "Business", description: "Business and management" },
  { id: 5, name: "Poetry", description: "Poetry collections" },
  { id: 6, name: "Lifestyle", description: "Lifestyle and cooking" },
];

const initialOrders: Order[] = [];

const initialReviews: Review[] = [
  { id: 1, bookId: 1, customerId: "customer", customerName: "Alex", rating: 5, comment: "A warm, thoughtful read. I finished it in two evenings.", date: "2026-03-15" },
  { id: 2, bookId: 2, customerId: "customer", customerName: "Daniel", rating: 4, comment: "Exactly the kind of practical inspiration I needed.", date: "2026-03-10" },
  { id: 3, bookId: 6, customerId: "customer", customerName: "Maria", rating: 5, comment: "Beautifully made and very easy to browse.", date: "2026-03-08" },
];

const navItems: { id: Module; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Overview", icon: LayoutDashboard },
  { id: "books", label: "Book catalog", icon: BookOpen },
  { id: "customers", label: "Customer space", icon: Users },
  { id: "orders", label: "Orders & delivery", icon: Truck },
  { id: "inventory", label: "Inventory desk", icon: Boxes },
  { id: "reviews", label: "Reviews", icon: Star },
];

const money = (value: number) => `₹${value.toFixed(2)}`;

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
  const [books, setBooks] = useState(initialBooks);
  const [authors, setAuthors] = useState(initialAuthors);
  const [categories, setCategories] = useState(initialCategories);
  const [orders, setOrders] = useState(initialOrders);
  const [reviews, setReviews] = useState(initialReviews);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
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
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cartDetails.reduce((sum, line) => sum + line.book.price * line.quantity, 0);
  const filteredBooks = books.filter((book) => `${book.title} ${book.author} ${book.category} ${book.isbn}`.toLowerCase().includes(query.toLowerCase()));

  const addToCart = (bookId: number) => {
    const book = books.find(b => b.id === bookId);
    setCart((current) => {
      const existing = current.find((line) => line.bookId === bookId);
      if (existing) return current.map((line) => line.bookId === bookId ? { ...line, quantity: Math.min(line.quantity + 1, books.find((book) => book.id === bookId)?.stock ?? line.quantity) } : line);
      return [...current, { bookId, quantity: 1 }];
    });
    showToastNotification(`Added ${book?.title || "book"} to cart`);
  };

  const changeQuantity = (bookId: number, amount: number) => setCart((current) => current.map((line) => line.bookId === bookId ? { ...line, quantity: Math.max(0, line.quantity + amount) } : line).filter((line) => line.quantity > 0));
  const selectModule = (module: Module) => { setActiveModule(module); setMobileNavOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const addReview = (review: Omit<Review, "id" | "date">) => {
    setReviews(prev => [...prev, { ...review, id: Math.max(...prev.map(r => r.id), 0) + 1, date: new Date().toISOString().split('T')[0] || "" }]);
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
            {account && account.notifications && <div className="relative"><Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => setNotificationPanelOpen(!notificationPanelOpen)}><Bell /></Button>{unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-terracotta text-[11px] font-bold text-cream">{unreadCount}</span>}</div>}
            <Button variant="outline" size="sm" onClick={() => setAccountOpen(true)}><CircleUserRound /> {account ? account.name : "Customer login"}</Button>
            <Button variant="default" size="sm" onClick={() => { if (!account) { setAccountOpen(true); } else { setCartOpen(true); } }}><ShoppingBag /> Cart <span className="rounded-full bg-primary-foreground/20 px-1.5 py-0.5 text-[11px]">{cartCount}</span></Button>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            {account && account.notifications && <div className="relative"><Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => setNotificationPanelOpen(!notificationPanelOpen)}><Bell /></Button>{unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-terracotta text-[11px] font-bold text-cream">{unreadCount}</span>}</div>}
            <Button variant="ghost" size="icon" aria-label="Open customer login" onClick={() => setAccountOpen(true)}><CircleUserRound /></Button>
            <Button variant="default" size="icon" aria-label={`Open cart with ${cartCount} items`} onClick={() => { if (!account) { setAccountOpen(true); } else { setCartOpen(true); } }}><ShoppingBag /></Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        <aside className={`${mobileNavOpen ? "block" : "hidden"} fixed inset-x-0 top-16 z-30 border-b border-line bg-paper p-4 md:sticky md:top-16 md:block md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:border-b-0 md:border-r md:p-6`}>
          <div className="mb-8 hidden md:block"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">Your reading desk</p><p className="mt-2 text-sm leading-5 text-muted-foreground">A simple place to discover your next good book.</p></div>
          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.filter(({ id }) => id !== "inventory" || isAdmin).map(({ id, label, icon: Icon }) => <Button key={id} variant={activeModule === id ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => selectModule(id)}><Icon /> {label}</Button>)}
          </nav>
          <div className="mt-8 border-t border-line pt-6"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Admin shortcuts</p>{isAdmin ? <Button variant="outline" className="w-full justify-start" onClick={() => selectModule("inventory")}><ClipboardList /> Admin dashboard</Button> : <Button variant="outline" className="w-full justify-start" onClick={() => setAccountOpen(true)}><ShieldCheck /> Admin login</Button>}</div>
          <div className="mt-auto hidden rounded-md bg-moss p-4 text-cream md:block"><p className="font-serif text-lg">“Books are a uniquely portable magic.”</p><p className="mt-2 text-xs text-cream/70">— Stephen King</p></div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">
          {activeModule === "home" && <Overview onBrowse={() => selectModule("books")} onOpenOrders={() => selectModule("orders")} books={books} onSelectBook={setSelectedBook} account={account} onLogin={() => setAccountOpen(true)} onAdd={addToCart} cart={cart} changeQuantity={changeQuantity} />}
          {activeModule === "books" && <Catalog books={filteredBooks} query={query} setQuery={setQuery} onSelectBook={setSelectedBook} onAdd={addToCart} account={account} onLogin={() => setAccountOpen(true)} cart={cart} changeQuantity={changeQuantity} />}
          {activeModule === "customers" && <CustomerSpace onLogin={() => setAccountOpen(true)} onBrowse={() => selectModule("books")} account={account} onOpenOrders={() => selectModule("orders")} onSignOut={() => { setAccount(null); setIsAdmin(false); setActiveModule("home"); }} onUpdateAccount={(updates) => setAccount(prev => prev ? { ...prev, ...updates } : null)} onShowToast={showToastNotification} />}
          {activeModule === "orders" && <Orders orders={orders} account={account} onLogin={() => setAccountOpen(true)} />}
          {activeModule === "inventory" && isAdmin && <Inventory books={books} setBooks={setBooks} />}
          {activeModule === "reviews" && <ReviewsModule reviews={reviews} books={books} onAddReview={addReview} account={account} onLogin={() => setAccountOpen(true)} />}
        </main>
      </div>

      {selectedBook && <BookDetails book={selectedBook} onClose={() => setSelectedBook(null)} onAdd={() => { addToCart(selectedBook.id); setSelectedBook(null); setCartOpen(true); }} account={account} onLogin={() => setAccountOpen(true)} />}
      {cartOpen && <CartDrawer details={cartDetails} total={cartTotal} onClose={() => setCartOpen(false)} onChange={changeQuantity} onCheckout={() => { setCartOpen(false); if (!account) { setAccountOpen(true); } else { setCheckoutOpen(true); } }} />}
      {accountOpen && <AccountDialog account={account} onClose={() => setAccountOpen(false)} onAuthenticated={(profile, admin) => { setAccount(profile); setIsAdmin(admin); setAccountOpen(false); showToastNotification(`Welcome ${profile.name} to Booksy!`, "success"); if (admin) setActiveModule("inventory"); }} onSignedOut={() => { setAccount(null); setIsAdmin(false); setActiveModule("home"); setAccountOpen(false); }} />}
      {checkoutOpen && <CheckoutDialog total={cartTotal} onClose={() => setCheckoutOpen(false)} account={account} onComplete={() => { 
            // Reduce stock for each item in cart (FR28)
            cart.forEach(line => {
              setBooks(prev => prev.map(book => 
                book.id === line.bookId 
                  ? { ...book, stock: Math.max(0, book.stock - line.quantity) }
                  : book
              ));
            });
            // Add new order to orders
            const orderDate = new Date().toISOString().split('T')[0] || "";
            const match = orderDate.match(/(\d{4})-(\d{2})-(\d{2})/);
            const year = match?.[1] || "20";
            const day = match?.[3] || "01";
            const dayYear = `${day}${year!.slice(-2)}`;
            const userNamePrefix = (account?.name || "GUEST").slice(0, 4).toUpperCase();
            const randomDigits = Math.floor(1000 + Math.random() * 9000);
            const newOrderId = `${userNamePrefix}-${dayYear}-${randomDigits}`;
            
            // Calculate tracking dates
            const orderDateObj = new Date(orderDate);
            const shippedDateObj = new Date(orderDateObj);
            shippedDateObj.setDate(shippedDateObj.getDate() + 2);
            
            const deliveryDays = Math.floor(Math.random() * 4) + 4; // 4-7 days after shipping
            const deliveredDateObj = new Date(shippedDateObj);
            deliveredDateObj.setDate(deliveredDateObj.getDate() + deliveryDays);
            
            const outForDeliveryDateObj = new Date(deliveredDateObj); // Same as delivered date
            
            const newOrder: Order = {
              id: newOrderId,
              customerId: account?.id || "guest",
              items: cart,
              total: cartTotal,
              status: "Pending",
              paymentStatus: "Successful",
              orderDate: orderDate,
              shippedDate: shippedDateObj.toISOString().split('T')[0]!,
              outForDeliveryDate: outForDeliveryDateObj.toISOString().split('T')[0]!,
              deliveredDate: deliveredDateObj.toISOString().split('T')[0]!,
              ...(account?.address && { deliveryAddress: account.address }),
              trackingNumber: `TRK${Date.now()}`
            };
            setOrders(prev => [...prev, newOrder]);
            setCheckoutOpen(false);
            setOrderPlaced(newOrderId);
            setCart([]);
            showToastNotification("Order placed successfully!", "success");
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

function Overview({ onBrowse, onOpenOrders, books, onSelectBook, account, onLogin, onAdd, cart, changeQuantity }: { onBrowse: () => void; onOpenOrders: () => void; books: Book[]; onSelectBook: (book: Book) => void; account: AccountProfile | null; onLogin: () => void; onAdd: (id: number) => void; cart: CartLine[]; changeQuantity: (id: number, amount: number) => void }) {
  return <div className="space-y-10">
    <section className="relative overflow-hidden rounded-md bg-ink text-cream shelf-shadow">
      <div className="absolute inset-0 paper-grid opacity-10" />
      <div className="relative grid min-h-[390px] items-end lg:grid-cols-[1fr_1fr]">
        <div className="max-w-xl p-7 sm:p-12 lg:pb-14"><p className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-sun"><span className="status-dot bg-sun" /> New arrivals are in</p><h1 className="text-5xl leading-[.96] sm:text-7xl">Find a story<br /><span className="text-sun">worth keeping.</span></h1><p className="mt-6 max-w-md text-sm leading-6 text-cream/70">A friendly, simple online bookstore for curious readers. Browse the shelf, save your favourites, and let your next chapter begin.</p><div className="mt-8 flex flex-wrap gap-3"><Button variant="default" className="bg-sun text-ink hover:bg-sun/90" onClick={onBrowse}>Explore the catalog <ArrowRight /></Button><Button variant="outline" className="border-cream/30 bg-transparent text-cream hover:bg-cream/10 hover:text-cream" onClick={onOpenOrders}>Track an order</Button></div></div>
        <div className="relative h-full min-h-[270px] p-4 sm:p-8 lg:min-h-0"><img src={bookstoreHero} alt="Three hardcover books on a terracotta shelf" width={1200} height={720} className="h-full min-h-[250px] w-full object-cover object-center" /></div>
      </div>
    </section>
    <section><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-terracotta">The shelf</p><h2 className="mt-1 text-3xl text-ink">Popular this week</h2></div><Button variant="link" className="hidden sm:inline-flex" onClick={onBrowse}>View all books <ArrowRight /></Button></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{books.slice(0, 4).map((book) => <BookCard key={book.id} book={book} onSelect={() => onSelectBook(book)} onAdd={() => onAdd(book.id)} compact account={account} onLogin={onLogin} cart={cart} changeQuantity={changeQuantity} />)}</div></section>
    <section className="grid gap-4 sm:grid-cols-3"><Stat icon={BookOpen} value="248" label="Books in catalog" /><Stat icon={Users} value="1,284" label="Happy readers" /><Stat icon={PackageCheck} value="98%" label="Orders delivered" /></section>
  </div>;
}

function Catalog({ books, query, setQuery, onSelectBook, onAdd, account, onLogin, cart, changeQuantity }: { books: Book[]; query: string; setQuery: (value: string) => void; onSelectBook: (book: Book) => void; onAdd: (id: number) => void; account: AccountProfile | null; onLogin: () => void; cart: CartLine[]; changeQuantity: (id: number, amount: number) => void }) {
  return <div><SectionHeading eyebrow="Module 01 · books, authors & categories" title="The book catalog" description="Search the collection, explore book details, and add your next read to the cart." action={<div className="relative w-full sm:w-72"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title, author, category, ISBN" className="pl-9 bg-cream" /></div>} /><div className="mb-5 flex flex-wrap items-center gap-2"><Badge variant="secondary">{books.length} results</Badge><Badge variant="outline"><Tag /> 6 categories</Badge><Badge variant="outline"><Users /> 14 authors</Badge></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{books.map((book) => <BookCard key={book.id} book={book} onSelect={() => onSelectBook(book)} onAdd={() => onAdd(book.id)} account={account} onLogin={onLogin} cart={cart} changeQuantity={changeQuantity} />)}</div>{books.length === 0 && <div className="border border-dashed border-line py-20 text-center"><Search className="mx-auto mb-3 text-muted-foreground" /><p className="font-serif text-2xl">No books found</p><p className="mt-2 text-sm text-muted-foreground">Try a different title, author, category, or ISBN.</p></div>}</div>;
}

function BookCard({ book, onSelect, onAdd, compact = false, account, onLogin, cart, changeQuantity }: { book: Book; onSelect: () => void; onAdd: () => void; compact?: boolean; account: AccountProfile | null; onLogin: () => void; cart: CartLine[]; changeQuantity: (id: number, amount: number) => void }) {
  const handleAddToCart = () => {
    if (!account) {
      onLogin();
      return;
    }
    onAdd();
  };

  const cartItem = cart.find(line => line.bookId === book.id);
  const quantity = cartItem?.quantity || 0;

  return <article className={`group border border-line bg-cream p-3 transition-transform hover:-translate-y-1 ${compact ? "" : "rounded-md"}`}><button className={`relative block w-full overflow-hidden text-left ${compact ? "aspect-[4/3]" : "aspect-[5/4]"}`} onClick={onSelect} aria-label={`View details for ${book.title}`}><div className={`${book.cover} flex h-full items-end justify-between p-5 text-cream`}><BookOpen className="h-8 w-8 opacity-60" /><span className="text-right font-serif text-lg leading-tight">{book.title}</span></div><div className="absolute left-3 top-3"><Badge className={book.stock === 0 ? "bg-destructive text-destructive-foreground" : "bg-cream text-ink"}>{book.stock === 0 ? "Out of stock" : `${book.stock} available`}</Badge></div></button><div className="px-1 pb-1 pt-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.1em] text-terracotta">{book.category}</p><h3 className="mt-1 text-xl leading-tight text-ink">{book.title}</h3><p className="mt-1 text-sm text-muted-foreground">by {book.author}</p></div><p className="font-semibold text-ink">{money(book.price)}</p></div><div className="mt-4 flex items-center justify-between gap-3"><span className="flex items-center gap-1 text-sm text-muted-foreground"><Star className="h-4 w-4 fill-sun text-sun" /> {book.rating}</span>{quantity > 0 ? <div className="flex items-center gap-2"><Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeQuantity(book.id, -1)}><Minus className="h-3 w-3" /></Button><span className="w-6 text-center text-sm font-medium">{quantity}</span><Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeQuantity(book.id, 1)}><Plus className="h-3 w-3" /></Button></div> : <Button size="sm" variant={book.stock === 0 ? "outline" : "default"} disabled={book.stock === 0} onClick={handleAddToCart}>{book.stock === 0 ? "Unavailable" : <><Plus /> Add to cart</>}</Button>}</div></div></article>;
}

function CustomerSpace({ onLogin, onBrowse, account, onOpenOrders, onSignOut, onUpdateAccount, onShowToast }: { onLogin: () => void; onBrowse: () => void; account: AccountProfile | null; onOpenOrders: () => void; onSignOut: () => void; onUpdateAccount: (updates: Partial<AccountProfile>) => void; onShowToast: (message: string, type?: "success" | "info") => void }) {
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editPhone, setEditPhone] = useState(account?.phone || "");
  const [editAddress, setEditAddress] = useState(account?.address || "");
  const [editLanguage, setEditLanguage] = useState(account?.language || "English");
  const [editNotifications, setEditNotifications] = useState(account?.notifications || false);
  
  const handleSaveProfile = () => {
    onUpdateAccount({
      phone: editPhone,
      address: editAddress,
      language: editLanguage,
      notifications: editNotifications
    });
    setEditProfileOpen(false);
    onShowToast("Profile updated successfully!", "success");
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

function Orders({ orders, account, onLogin }: { orders: Order[]; account: AccountProfile | null; onLogin: () => void }) {
  if (!account) {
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

  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
  const onTheWay = orders.filter(o => o.status === "Shipped").length;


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
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">Recent orders</p>
            <h2 className="mt-1 text-2xl text-ink">Order history</h2>
          </div>
          <Badge variant="secondary">Customer: {account.name}</Badge>
        </div>
        <div className="divide-y divide-line">
          {orders.map((order) => (
            <div key={order.id} className="p-5">
              <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr_1fr_1fr] sm:items-center">
                <div>
                  <p className="font-semibold text-ink">{order.id}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{order.items.length} items</p>
                  {order.trackingNumber && <p className="mt-1 text-xs text-muted-foreground">Tracking: {order.trackingNumber}</p>}
                </div>
                <p className="text-sm text-muted-foreground">{order.orderDate}</p>
                <p className="font-semibold text-ink">{money(order.total)}</p>
                <Badge className={getStatusColor(order.status)}>
                  <span className={`status-dot mr-2 ${getStatusDotColor(order.status)}`} />
                  {order.status}
                </Badge>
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

function Inventory({ books, setBooks }: { books: Book[]; setBooks: (books: Book[]) => void }) {
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newPrice, setNewPrice] = useState("18");
  const [newIsbn, setNewIsbn] = useState("");
  const [newPublisher, setNewPublisher] = useState("");
  const [newPubDate, setNewPubDate] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState("Literary");
  
  const updateStock = (id: number, amount: number) => setBooks(books.map((book) => book.id === id ? { ...book, stock: Math.max(0, book.stock + amount) } : book));
  
  const deleteBook = (id: number) => setBooks(books.filter((book) => book.id !== id));
  
  const addBook = () => {
    if (!newTitle.trim() || !newAuthor.trim() || !newIsbn.trim()) return;
    setBooks([...books, {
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
      publicationDate: newPubDate || new Date().toISOString().split('T')[0] || ""
    }]); 
    setNewTitle(""); 
    setNewAuthor("");
    setNewPrice("18");
    setNewIsbn("");
    setNewPublisher("");
    setNewPubDate("");
    setNewDescription("");
    setNewCategory("Literary");
    setShowForm(false); 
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
        <div className="mb-6 border border-terracotta bg-cream p-5">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">New book</p>
            <h2 className="mt-1 text-2xl text-ink">Add to catalog</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Book name" />
            <Input value={newAuthor} onChange={(event) => setNewAuthor(event.target.value)} placeholder="Author" />
            <Input value={newIsbn} onChange={(event) => setNewIsbn(event.target.value)} placeholder="ISBN" />
            <Input value={newPublisher} onChange={(event) => setNewPublisher(event.target.value)} placeholder="Publisher" />
            <Input type="date" value={newPubDate} onChange={(event) => setNewPubDate(event.target.value)} placeholder="Publication Date" />
            <Input type="number" value={newPrice} onChange={(event) => setNewPrice(event.target.value)} placeholder="Price" />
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
          <Button className="mt-4" onClick={addBook} disabled={!newTitle.trim() || !newAuthor.trim() || !newIsbn.trim()}>
            <Check /> Save book
          </Button>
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
              <div className="mb-4 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className={star <= review.rating ? "fill-sun text-sun" : "text-muted-foreground"} />
                ))}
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

function BookDetails({ book, onClose, onAdd, account, onLogin }: { book: Book; onClose: () => void; onAdd: () => void; account: AccountProfile | null; onLogin: () => void }) {
  const handleAddToCart = () => {
    if (!account) {
      onLogin();
      return;
    }
    onAdd();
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
              <Star className="h-4 w-4 fill-sun text-sun" /> {book.rating} / 5
            </span>
            <span className="text-sm text-muted-foreground">· 18 reviews</span>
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
const ADMIN_PASSWORD = import.meta.env["VITE_ADMIN_PASSWORD"] || "Veer@123";

function AccountDialog({ account, onClose, onAuthenticated, onSignedOut }: { account: AccountProfile | null; onClose: () => void; onAuthenticated: (profile: AccountProfile, isAdmin: boolean) => void; onSignedOut: () => void }) {
  const [adminMode, setAdminMode] = useState(false);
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

  const submitStep2 = () => {
    setMessage(null);
    if (!address.trim()) {
      setMessage({ type: "error", text: "Please enter your address." });
      return;
    }
    onAuthenticated({ 
      id: "customer", 
      name: name.trim(), 
      email: email.trim(), 
      phone: phone.trim(),
      address: address.trim(),
      language,
      notifications
    }, false);
    onClose();
  };

  const submit = async () => {
    setMessage(null);
    if (adminMode) {
      if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
        setMessage({ type: "error", text: "This email is not allowed to access the admin dashboard." });
        return;
      }
      if (password !== ADMIN_PASSWORD) {
        setMessage({ type: "error", text: "Invalid password." });
        return;
      }
      onAuthenticated({ id: "admin", name: "Admin", email: ADMIN_EMAIL, phone: null }, true);
      onClose();
    }
  };

  const signOut = () => {
    onSignedOut();
  };

  if (account) {
    return <ModalShell onClose={onClose}><div className="py-4"><span className="grid h-14 w-14 place-items-center rounded-full bg-moss-soft text-moss"><CircleUserRound className="h-7 w-7" /></span><h2 className="mt-4 text-4xl text-ink">{account.name}</h2><p className="mt-1 text-sm text-muted-foreground">{account.email}</p>{account.phone && <p className="mt-1 text-sm text-muted-foreground">{account.phone}</p>}{account.address && <p className="mt-1 text-sm text-muted-foreground">{account.address}</p>}<div className="mt-6 flex gap-3"><Button variant="outline" onClick={signOut}><LogOut /> Sign out</Button><Button onClick={onClose}>Continue browsing <ArrowRight /></Button></div></div></ModalShell>;
  }

  if (adminMode) {
    return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Admin access</p><h2 className="mt-2 text-4xl text-ink">Admin sign in</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Sign in to access the admin dashboard and manage inventory.</p></div><div className="space-y-4"><Input placeholder="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /><Input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} />{message && <p className={`text-sm ${message.type === "error" ? "text-destructive" : "text-moss"}`}>{message.text}</p>}<Button className="w-full" disabled={busy} onClick={() => void submit()}>{busy ? "Please wait…" : "Sign in"} <ArrowRight /></Button></div><div className="mt-6 space-y-2 text-center text-sm text-muted-foreground"><div><Button variant="link" className="px-1" onClick={() => { setAdminMode(false); setMessage(null); setStep(1); }}><ShieldCheck className="h-3.5 w-3.5" /> Back to customer login</Button></div></div></ModalShell>;
  }

  return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Customer account</p><h2 className="mt-2 text-4xl text-ink">Create your account</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Step {step} of 2</p></div>
    {step === 1 ? (
      <div className="space-y-4">
        <Input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input placeholder="Phone number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Input placeholder="Confirm password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void submitStep1(); }} />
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
      <div><Button variant="link" className="px-1" onClick={() => { setAdminMode(true); setMessage(null); setStep(1); }}><ShieldCheck className="h-3.5 w-3.5" /> Admin login</Button></div>
    </div>
  </ModalShell>;
}

function CheckoutDialog({ total, onClose, onComplete, account }: { total: number; onClose: () => void; onComplete: () => void; account: AccountProfile | null }) { 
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
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onComplete();
    }, 2000);
  };
  
  return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Checkout · demo mode</p><h2 className="mt-2 text-4xl text-ink">Ready to order?</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Add a delivery address and choose a payment method. Nothing will be charged.</p></div><div className="space-y-4"><Input placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} /><Input placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} /><Input placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} /><div><label className="mb-2 block text-sm font-medium text-ink">Payment method</label><div className="grid gap-2 sm:grid-cols-3">{["Cash on Delivery", "UPI", "Card"].map((method) => <button key={method} onClick={() => handlePaymentChange(method)} className={`border p-3 text-left text-sm transition-colors ${payment === method ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}><CreditCard className="mb-2 h-4 w-4" />{method}</button>)}</div></div>{payment === "Card" && <div className="space-y-3 border-t border-line pt-4"><Input placeholder="Card number" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} /><Input placeholder="MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} /><Input placeholder="CVV" type="password" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} /></div>}{payment === "UPI" && <div className="space-y-3 border-t border-line pt-4"><div className="flex gap-3"><button onClick={() => handleUpiSubOptionChange("netbanking")} className={`flex-1 border p-3 text-sm transition-colors ${upiSubOption === "netbanking" ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}>Netbanking</button><button onClick={() => handleUpiSubOptionChange("upiId")} className={`flex-1 border p-3 text-sm transition-colors ${upiSubOption === "upiId" ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}>UPI ID</button><button onClick={() => handleUpiSubOptionChange("apps")} className={`flex-1 border p-3 text-sm transition-colors ${upiSubOption === "apps" ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}>Apps</button></div>{upiSubOption === "netbanking" && <Input placeholder="Bank name" />}{upiSubOption === "upiId" && <Input placeholder="UPI ID" value={upiId} onChange={(e) => setUpiId(e.target.value)} />}{upiSubOption === "apps" && <><select value={upiApp} onChange={(e) => setUpiApp(e.target.value)} className="w-full rounded-md border border-line bg-cream px-3 py-2 text-sm"><option value="GPay">Google Pay</option><option value="PhonePe">PhonePe</option><option value="Paytm">Paytm</option><option value="Navi">Navi</option></select><Input placeholder="UPI ID" value={upiId} onChange={(e) => setUpiId(e.target.value)} className="mt-3" /></>}</div>}<div className="mt-5 flex items-center justify-between border-t border-line pt-5"><span className="text-muted-foreground">Order total</span><span className="font-serif text-3xl text-ink">{money(total)}</span></div><Button className="w-full" disabled={isProcessing} onClick={handlePlaceOrder}>{isProcessing ? "Processing payment..." : <><Check /> Place order with {payment}</>}</Button></div></ModalShell>; }

function OrderConfirmation({ onClose, orderId, onTrackOrder }: { onClose: () => void; orderId: string; onTrackOrder: () => void }) { 
  const [showConfetti, setShowConfetti] = useState(true);
  
  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);
  
  return <ModalShell onClose={onClose}><div className="py-8 text-center relative">{showConfetti && <div className="absolute inset-0 pointer-events-none overflow-hidden"><div className="absolute top-0 left-1/4 animate-bounce" style={{ animationDelay: '0s' }}>🎉</div><div className="absolute top-4 right-1/4 animate-bounce" style={{ animationDelay: '0.2s' }}>🎊</div><div className="absolute top-8 left-1/3 animate-bounce" style={{ animationDelay: '0.4s' }}>✨</div><div className="absolute top-2 right-1/3 animate-bounce" style={{ animationDelay: '0.6s' }}>🎈</div><div className="absolute top-12 left-1/2 animate-bounce" style={{ animationDelay: '0.8s' }}>🎉</div><div className="absolute top-6 right-1/2 animate-bounce" style={{ animationDelay: '1s' }}>🎊</div></div>}<span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-blue-100 text-blue-600"><Check className="h-10 w-10" /></span><p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Payment done</p><h2 className="mt-2 text-4xl text-ink">Order placed successful!</h2><p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">Your order <strong className="text-ink">{orderId}</strong> is confirmed. We'll move it to Processing shortly.</p><div className="mt-7 border border-line bg-paper-soft p-4 text-left"><div className="flex justify-between text-sm"><span className="text-muted-foreground">Payment</span><span className="font-semibold text-blue-600">Successful</span></div><div className="mt-3 flex justify-between text-sm"><span className="text-muted-foreground">Delivery</span><span className="font-semibold text-ink">Order Placed</span></div></div><Button className="mt-6" onClick={onTrackOrder}><Truck /> Track order</Button></div></ModalShell>; }