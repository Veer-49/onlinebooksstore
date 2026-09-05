import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BookOpen,
  BookMarked,
  Boxes,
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
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { syncAccount } from "@/lib/account.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bookroom — Simple Online Bookstore" },
      { name: "description", content: "Browse books, manage a cart, place dummy-payment orders, and manage inventory in Bookroom." },
      { property: "og:title", content: "Bookroom — Simple Online Bookstore" },
      { property: "og:description", content: "Browse books, manage a cart, place dummy-payment orders, and manage inventory in Bookroom." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  description: string;
  cover: string;
  rating: number;
};

type CartLine = { bookId: number; quantity: number };
type Module = "home" | "books" | "customers" | "orders" | "inventory";
type AccountProfile = { id: string; name: string; email: string; phone: string | null };

const initialBooks: Book[] = [
  { id: 1, title: "The Quiet Archive", author: "Mira Sen", category: "Literary", price: 18.5, stock: 12, rating: 4.8, cover: "cover-red", description: "A tender novel about memory, family, and the stories we keep in ordinary places." },
  { id: 2, title: "Field Notes for Tomorrow", author: "Jon Bell", category: "Non-fiction", price: 24, stock: 7, rating: 4.6, cover: "cover-moss", description: "A practical and optimistic collection of ideas for building a more thoughtful future." },
  { id: 3, title: "An Atlas of Small Stars", author: "Nadia Okafor", category: "Science", price: 21.75, stock: 0, rating: 4.9, cover: "cover-ink", description: "A visual guide to the night sky, full of approachable science and wonder." },
  { id: 4, title: "The Art of Starting", author: "Eli Moreno", category: "Business", price: 16, stock: 18, rating: 4.5, cover: "cover-sky", description: "Clear, encouraging lessons for turning a good idea into a first useful step." },
  { id: 5, title: "Garden After Rain", author: "Rhea Thomas", category: "Poetry", price: 14.25, stock: 4, rating: 4.7, cover: "cover-sun", description: "Short poems about growth, weather, and the quiet bravery of beginning again." },
  { id: 6, title: "A Beginner's Kitchen", author: "Sami Patel", category: "Lifestyle", price: 29, stock: 9, rating: 4.4, cover: "cover-paper", description: "Simple recipes and kitchen confidence for busy people cooking at home." },
];

const navItems: { id: Module; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Overview", icon: LayoutDashboard },
  { id: "books", label: "Book catalog", icon: BookOpen },
  { id: "customers", label: "Customer space", icon: Users },
  { id: "orders", label: "Orders & delivery", icon: Truck },
  { id: "inventory", label: "Inventory desk", icon: Boxes },
];

const money = (value: number) => `$${value.toFixed(2)}`;

function Bookroom() {
  const syncAccountFn = useServerFn(syncAccount);
  const [activeModule, setActiveModule] = useState<Module>("home");
  const [books, setBooks] = useState(initialBooks);
  const [cart, setCart] = useState<CartLine[]>([{ bookId: 1, quantity: 1 }, { bookId: 4, quantity: 2 }]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [account, setAccount] = useState<AccountProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user || !mounted) return;
      try {
        const result = await syncAccountFn();
        if (mounted) {
          setAccount(result.profile);
          setIsAdmin(result.isAdmin);
        }
      } catch (error) {
        console.error("Unable to load the account", error);
      }
    });
    return () => { mounted = false; };
  }, [syncAccountFn]);

  const cartDetails = useMemo(() => cart.map((line) => ({ ...line, book: books.find((book) => book.id === line.bookId) })).filter((line): line is CartLine & { book: Book } => Boolean(line.book)), [cart, books]);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cartDetails.reduce((sum, line) => sum + line.book.price * line.quantity, 0);
  const filteredBooks = books.filter((book) => `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(query.toLowerCase()));

  const addToCart = (bookId: number) => {
    setCart((current) => {
      const existing = current.find((line) => line.bookId === bookId);
      if (existing) return current.map((line) => line.bookId === bookId ? { ...line, quantity: Math.min(line.quantity + 1, books.find((book) => book.id === bookId)?.stock ?? line.quantity) } : line);
      return [...current, { bookId, quantity: 1 }];
    });
  };

  const changeQuantity = (bookId: number, amount: number) => setCart((current) => current.map((line) => line.bookId === bookId ? { ...line, quantity: Math.max(0, line.quantity + amount) } : line).filter((line) => line.quantity > 0));
  const selectModule = (module: Module) => { setActiveModule(module); setMobileNavOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <div className="bookroom-shell">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Button className="md:hidden" variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setMobileNavOpen(!mobileNavOpen)}><Menu /></Button>
            <button className="flex items-center gap-2 text-left" onClick={() => selectModule("home")} aria-label="Go to Bookroom overview">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-cream"><BookMarked className="h-4 w-4" /></span>
              <span className="font-serif text-xl font-semibold tracking-tight text-ink">bookroom<span className="text-terracotta">.</span></span>
            </button>
          </div>
          <div className="hidden items-center gap-6 md:flex">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">College project · bookstore desk</span>
            <Button variant="outline" size="sm" onClick={() => setAccountOpen(true)}><CircleUserRound /> {account ? account.name : "Customer login"}</Button>
            <Button variant="default" size="sm" onClick={() => setCartOpen(true)}><ShoppingBag /> Cart <span className="rounded-full bg-primary-foreground/20 px-1.5 py-0.5 text-[11px]">{cartCount}</span></Button>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="ghost" size="icon" aria-label="Open customer login" onClick={() => setAccountOpen(true)}><CircleUserRound /></Button>
            <Button variant="default" size="icon" aria-label={`Open cart with ${cartCount} items`} onClick={() => setCartOpen(true)}><ShoppingBag /></Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        <aside className={`${mobileNavOpen ? "block" : "hidden"} fixed inset-x-0 top-16 z-30 border-b border-line bg-paper p-4 md:sticky md:top-16 md:block md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:border-b-0 md:border-r md:p-6`}>
          <div className="mb-8 hidden md:block"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">Your reading desk</p><p className="mt-2 text-sm leading-5 text-muted-foreground">A simple place to discover your next good book.</p></div>
          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.filter(({ id }) => id !== "inventory" || isAdmin).map(({ id, label, icon: Icon }) => <Button key={id} variant={activeModule === id ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => selectModule(id)}><Icon /> {label}{id === "orders" && <Badge className="ml-auto bg-sun text-ink">2</Badge>}</Button>)}
          </nav>
          <div className="mt-8 border-t border-line pt-6"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Admin shortcuts</p>{isAdmin ? <Button variant="outline" className="w-full justify-start" onClick={() => selectModule("inventory")}><ClipboardList /> Admin dashboard</Button> : <Button variant="outline" className="w-full justify-start" onClick={() => setAccountOpen(true)}><ShieldCheck /> Admin login</Button>}</div>
          <div className="mt-auto hidden rounded-md bg-moss p-4 text-cream md:block"><p className="font-serif text-lg">“Books are a uniquely portable magic.”</p><p className="mt-2 text-xs text-cream/70">— Stephen King</p></div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">
          {activeModule === "home" && <Overview onBrowse={() => selectModule("books")} onOpenOrders={() => selectModule("orders")} books={books} onSelectBook={setSelectedBook} />}
          {activeModule === "books" && <Catalog books={filteredBooks} query={query} setQuery={setQuery} onSelectBook={setSelectedBook} onAdd={addToCart} />}
          {activeModule === "customers" && <CustomerSpace onLogin={() => setAccountOpen(true)} onBrowse={() => selectModule("books")} />}
          {activeModule === "orders" && <Orders onTrack={() => setOrderPlaced(true)} />}
          {activeModule === "inventory" && isAdmin && <Inventory books={books} setBooks={setBooks} />}
        </main>
      </div>

      {selectedBook && <BookDetails book={selectedBook} onClose={() => setSelectedBook(null)} onAdd={() => { addToCart(selectedBook.id); setSelectedBook(null); setCartOpen(true); }} />}
      {cartOpen && <CartDrawer details={cartDetails} total={cartTotal} onClose={() => setCartOpen(false)} onChange={changeQuantity} onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }} />}
      {accountOpen && <AccountDialog account={account} onClose={() => setAccountOpen(false)} onAuthenticated={(profile, admin) => { setAccount(profile); setIsAdmin(admin); setAccountOpen(false); }} onSignedOut={() => { setAccount(null); setIsAdmin(false); setActiveModule("home"); setAccountOpen(false); }} />}
      {checkoutOpen && <CheckoutDialog total={cartTotal} onClose={() => setCheckoutOpen(false)} onComplete={() => { setCheckoutOpen(false); setOrderPlaced(true); setCart([]); }} />}
      {orderPlaced && <OrderConfirmation onClose={() => setOrderPlaced(false)} />}
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-terracotta">{eyebrow}</p><h1 className="text-4xl leading-none text-ink sm:text-5xl">{title}</h1>{description && <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}</div>{action}</div>;
}

function Overview({ onBrowse, onOpenOrders, books, onSelectBook }: { onBrowse: () => void; onOpenOrders: () => void; books: Book[]; onSelectBook: (book: Book) => void }) {
  return <div className="space-y-10">
    <section className="relative overflow-hidden rounded-md bg-ink text-cream shelf-shadow">
      <div className="absolute inset-0 paper-grid opacity-10" />
      <div className="relative grid min-h-[390px] items-end lg:grid-cols-[1fr_1fr]">
        <div className="max-w-xl p-7 sm:p-12 lg:pb-14"><p className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-sun"><span className="status-dot bg-sun" /> New arrivals are in</p><h1 className="text-5xl leading-[.96] sm:text-7xl">Find a story<br /><span className="text-sun">worth keeping.</span></h1><p className="mt-6 max-w-md text-sm leading-6 text-cream/70">A friendly, simple online bookstore for curious readers. Browse the shelf, save your favourites, and let your next chapter begin.</p><div className="mt-8 flex flex-wrap gap-3"><Button variant="default" className="bg-sun text-ink hover:bg-sun/90" onClick={onBrowse}>Explore the catalog <ArrowRight /></Button><Button variant="outline" className="border-cream/30 bg-transparent text-cream hover:bg-cream/10 hover:text-cream" onClick={onOpenOrders}>Track an order</Button></div></div>
        <div className="relative h-full min-h-[270px] p-4 sm:p-8 lg:min-h-0"><img src={bookstoreHero} alt="Three hardcover books on a terracotta shelf" width={1200} height={720} className="h-full min-h-[250px] w-full object-cover object-center" /></div>
      </div>
    </section>
    <section><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-terracotta">The shelf</p><h2 className="mt-1 text-3xl text-ink">Popular this week</h2></div><Button variant="link" className="hidden sm:inline-flex" onClick={onBrowse}>View all books <ArrowRight /></Button></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{books.slice(0, 4).map((book) => <BookCard key={book.id} book={book} onSelect={() => onSelectBook(book)} onAdd={() => {}} compact />)}</div></section>
    <section className="grid gap-4 sm:grid-cols-3"><Stat icon={BookOpen} value="248" label="Books in catalog" /><Stat icon={Users} value="1,284" label="Happy readers" /><Stat icon={PackageCheck} value="98%" label="Orders delivered" /></section>
  </div>;
}

function Stat({ icon: Icon, value, label }: { icon: LucideIcon; value: string; label: string }) { return <div className="flex items-center gap-4 border-t-2 border-ink py-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-moss-soft text-moss"><Icon className="h-5 w-5" /></span><div><p className="font-serif text-3xl text-ink">{value}</p><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p></div></div>; }

function Catalog({ books, query, setQuery, onSelectBook, onAdd }: { books: Book[]; query: string; setQuery: (value: string) => void; onSelectBook: (book: Book) => void; onAdd: (id: number) => void }) {
  return <div><SectionHeading eyebrow="Module 01 · books, authors & categories" title="The book catalog" description="Search the collection, explore book details, and add your next read to the cart." action={<div className="relative w-full sm:w-72"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title, author, category" className="pl-9 bg-cream" /></div>} /><div className="mb-5 flex flex-wrap items-center gap-2"><Badge variant="secondary">{books.length} results</Badge><Badge variant="outline"><Tag /> 6 categories</Badge><Badge variant="outline"><Users /> 14 authors</Badge></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{books.map((book) => <BookCard key={book.id} book={book} onSelect={() => onSelectBook(book)} onAdd={() => onAdd(book.id)} />)}</div>{books.length === 0 && <div className="border border-dashed border-line py-20 text-center"><Search className="mx-auto mb-3 text-muted-foreground" /><p className="font-serif text-2xl">No books found</p><p className="mt-2 text-sm text-muted-foreground">Try a different title, author, or category.</p></div>}</div>;
}

function BookCard({ book, onSelect, onAdd, compact = false }: { book: Book; onSelect: () => void; onAdd: () => void; compact?: boolean }) {
  return <article className={`group border border-line bg-cream p-3 transition-transform hover:-translate-y-1 ${compact ? "" : "rounded-md"}`}><button className={`relative block w-full overflow-hidden text-left ${compact ? "aspect-[4/3]" : "aspect-[5/4]"}`} onClick={onSelect} aria-label={`View details for ${book.title}`}><div className={`${book.cover} flex h-full items-end justify-between p-5 text-cream`}><BookOpen className="h-8 w-8 opacity-60" /><span className="text-right font-serif text-lg leading-tight">{book.title}</span></div><div className="absolute left-3 top-3"><Badge className={book.stock === 0 ? "bg-destructive text-destructive-foreground" : "bg-cream text-ink"}>{book.stock === 0 ? "Out of stock" : `${book.stock} available`}</Badge></div></button><div className="px-1 pb-1 pt-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.1em] text-terracotta">{book.category}</p><h3 className="mt-1 text-xl leading-tight text-ink">{book.title}</h3><p className="mt-1 text-sm text-muted-foreground">by {book.author}</p></div><p className="font-semibold text-ink">{money(book.price)}</p></div><div className="mt-4 flex items-center justify-between gap-3"><span className="flex items-center gap-1 text-sm text-muted-foreground"><Star className="h-4 w-4 fill-sun text-sun" /> {book.rating}</span><Button size="sm" variant={book.stock === 0 ? "outline" : "default"} disabled={book.stock === 0} onClick={onAdd}>{book.stock === 0 ? "Unavailable" : <><Plus /> Add to cart</>}</Button></div></div></article>;
}

function CustomerSpace({ onLogin, onBrowse }: { onLogin: () => void; onBrowse: () => void }) { return <div><SectionHeading eyebrow="Module 02 · customer & shopping cart" title="Your reader space" description="Keep your profile simple, browse the shelf, and manage your reading list in one place." /><div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]"><div className="border border-line bg-cream p-6 sm:p-8"><div className="flex items-start justify-between gap-4"><div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-full bg-sun text-ink"><CircleUserRound /></span><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">Guest reader</p><h2 className="mt-1 text-3xl text-ink">Welcome back, Alex.</h2><p className="mt-1 text-sm text-muted-foreground">alex@example.com</p></div></div><Button variant="outline" size="sm" onClick={onLogin}>Edit profile</Button></div><div className="mt-8 grid gap-3 sm:grid-cols-3"><div className="bg-paper-soft p-4"><p className="text-2xl font-semibold text-ink">12</p><p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Books read</p></div><div className="bg-paper-soft p-4"><p className="text-2xl font-semibold text-ink">3</p><p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Reviews</p></div><div className="bg-paper-soft p-4"><p className="text-2xl font-semibold text-ink">Gold</p><p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Reader tier</p></div></div><Button className="mt-6" onClick={onBrowse}>Browse books <ArrowRight /></Button></div><div className="border border-line bg-moss p-6 text-cream sm:p-8"><BookMarked className="mb-10 h-7 w-7 text-sun" /><h2 className="text-3xl">Make space<br />for a new idea.</h2><p className="mt-3 text-sm leading-6 text-cream/70">Your cart is waiting with two titles selected. Checkout takes less than a minute.</p><Button className="mt-6 bg-sun text-ink hover:bg-sun/90" onClick={onLogin}>Sign in to continue</Button></div></div><Reviews /></div>; }

function Reviews() { return <section className="mt-10"><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-terracotta">Module 04 · reviews</p><h2 className="mt-1 text-3xl text-ink">What readers say</h2></div><Badge variant="secondary">4.7 average rating</Badge></div><div className="grid gap-4 md:grid-cols-3">{[["“A warm, thoughtful read. I finished it in two evenings.”", "Priya K.", "The Quiet Archive"], ["“Exactly the kind of practical inspiration I needed.”", "Daniel R.", "Field Notes for Tomorrow"], ["“Beautifully made and very easy to browse.”", "Maria S.", "A Beginner's Kitchen"]].map(([quote, name, book]) => <div key={name} className="border-t-2 border-ink bg-cream p-5"><div className="mb-4 flex gap-1">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className="h-4 w-4 fill-sun text-sun" />)}</div><p className="font-serif text-xl leading-snug text-ink">{quote}</p><p className="mt-5 text-xs uppercase tracking-[0.1em] text-muted-foreground">{name} · {book}</p></div>)}</div></section>; }

function Orders({ onTrack }: { onTrack: () => void }) { return <div><SectionHeading eyebrow="Module 03 · order, payment & delivery" title="Orders & delivery" description="See order summaries, choose dummy payment methods, and follow each delivery status." action={<Button onClick={onTrack}><Truck /> Track latest order</Button>} /><div className="mb-8 grid gap-4 sm:grid-cols-3"><Stat icon={ClipboardList} value="8" label="Total orders" /><Stat icon={CreditCard} value="$184.50" label="Spent this year" /><Stat icon={Truck} value="2" label="On the way" /></div><div className="overflow-hidden border border-line bg-cream"><div className="flex items-center justify-between border-b border-line p-5"><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">Recent orders</p><h2 className="mt-1 text-2xl text-ink">Order history</h2></div><Badge variant="secondary">Customer: Alex</Badge></div><div className="divide-y divide-line">{[["BR-2026-0042", "Mar 18, 2026", "$61.50", "Shipped", "Field Notes for Tomorrow + 1"], ["BR-2026-0038", "Mar 04, 2026", "$29.00", "Delivered", "A Beginner's Kitchen"]].map(([id, date, total, status, items]) => <div key={id} className="grid gap-3 p-5 sm:grid-cols-[1.3fr_1fr_1fr_1fr_auto] sm:items-center"><div><p className="font-semibold text-ink">{id}</p><p className="mt-1 text-sm text-muted-foreground">{items}</p></div><p className="text-sm text-muted-foreground">{date}</p><p className="font-semibold text-ink">{total}</p><Badge className={status === "Delivered" ? "bg-moss-soft text-moss" : "bg-sun text-ink"}><span className={`status-dot mr-2 ${status === "Delivered" ? "bg-moss" : "bg-terracotta"}`} />{status}</Badge><Button variant="outline" size="sm" onClick={onTrack}>View tracking</Button></div>)}</div></div><div className="mt-8 border border-line bg-paper-soft p-5"><div className="flex items-center gap-3"><PackageCheck className="text-moss" /><div><p className="font-semibold text-ink">Dummy payment mode enabled</p><p className="text-sm text-muted-foreground">Use Cash on Delivery, UPI, or Card for demonstration. No real charges are made.</p></div></div></div></div>; }

function Inventory({ books, setBooks }: { books: Book[]; setBooks: (books: Book[]) => void }) { const [showForm, setShowForm] = useState(false); const [newTitle, setNewTitle] = useState(""); const [newAuthor, setNewAuthor] = useState(""); const [newPrice, setNewPrice] = useState("18"); const updateStock = (id: number, amount: number) => setBooks(books.map((book) => book.id === id ? { ...book, stock: Math.max(0, book.stock + amount) } : book)); const addBook = () => { if (!newTitle.trim() || !newAuthor.trim()) return; setBooks([...books, { id: Math.max(...books.map((book) => book.id)) + 1, title: newTitle, author: newAuthor, category: "New arrival", price: Number(newPrice) || 18, stock: 5, rating: 0, cover: "cover-paper", description: "A new title ready to be discovered." }]); setNewTitle(""); setNewAuthor(""); setShowForm(false); }; return <div><SectionHeading eyebrow="Admin desk · module 01 & 04" title="Inventory dashboard" description="Manage books, authors, categories, reviews, and available stock from one clean table." action={<Button onClick={() => setShowForm(!showForm)}>{showForm ? <X /> : <Plus />} {showForm ? "Close form" : "Add new book"}</Button>} />{showForm && <div className="mb-6 border border-terracotta bg-cream p-5"><div className="mb-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-terracotta">New book</p><h2 className="mt-1 text-2xl text-ink">Add to catalog</h2></div><div className="grid gap-3 sm:grid-cols-3"><Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Book name" /><Input value={newAuthor} onChange={(event) => setNewAuthor(event.target.value)} placeholder="Author" /><Input type="number" value={newPrice} onChange={(event) => setNewPrice(event.target.value)} placeholder="Price" /></div><Button className="mt-4" onClick={addBook} disabled={!newTitle.trim() || !newAuthor.trim()}><Check /> Save book</Button></div>}<div className="grid gap-4 sm:grid-cols-3"><Stat icon={Boxes} value={String(books.reduce((sum, book) => sum + book.stock, 0))} label="Units in stock" /><Stat icon={BookOpen} value={String(books.length)} label="Active titles" /><Stat icon={Tag} value="6" label="Categories" /></div><div className="mt-8 overflow-x-auto border border-line bg-cream"><table className="w-full min-w-[700px] text-left"><thead className="border-b border-line bg-paper-soft text-xs uppercase tracking-[0.12em] text-muted-foreground"><tr><th className="p-4 font-semibold">Book</th><th className="p-4 font-semibold">Category</th><th className="p-4 font-semibold">Price</th><th className="p-4 font-semibold">Stock</th><th className="p-4 font-semibold">Manage</th></tr></thead><tbody className="divide-y divide-line">{books.map((book) => <tr key={book.id}><td className="p-4"><p className="font-semibold text-ink">{book.title}</p><p className="mt-1 text-sm text-muted-foreground">{book.author}</p></td><td className="p-4"><Badge variant="outline">{book.category}</Badge></td><td className="p-4 font-semibold text-ink">{money(book.price)}</td><td className="p-4"><span className={book.stock === 0 ? "font-semibold text-destructive" : "text-ink"}>{book.stock === 0 ? "Out of stock" : `${book.stock} units`}</span></td><td className="p-4"><div className="flex gap-1"><Button variant="outline" size="icon" aria-label={`Decrease ${book.title} stock`} onClick={() => updateStock(book.id, -1)}><Minus /></Button><Button variant="outline" size="icon" aria-label={`Increase ${book.title} stock`} onClick={() => updateStock(book.id, 1)}><Plus /></Button></div></td></tr>)}</tbody></table></div></div>; }

function ModalShell({ children, onClose, wide = false }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) { return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 sm:items-center sm:p-6"><div className={`relative max-h-[90vh] w-full overflow-y-auto bg-paper p-6 shadow-2xl sm:p-8 ${wide ? "max-w-2xl" : "max-w-lg"}`}><Button variant="ghost" size="icon" className="absolute right-4 top-4" onClick={onClose} aria-label="Close dialog"><X /></Button>{children}</div></div>; }

function BookDetails({ book, onClose, onAdd }: { book: Book; onClose: () => void; onAdd: () => void }) { return <ModalShell onClose={onClose} wide><div className="grid gap-7 sm:grid-cols-[.8fr_1.2fr] sm:items-center"><div className={`${book.cover} flex aspect-[3/4] items-end justify-between p-6 text-cream`}><BookOpen className="h-10 w-10 opacity-60" /><span className="text-right font-serif text-2xl leading-tight">{book.title}</span></div><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">{book.category} · Book #{String(book.id).padStart(3, "0")}</p><h2 className="mt-2 text-4xl leading-none text-ink">{book.title}</h2><p className="mt-3 text-sm text-muted-foreground">Written by {book.author}</p><div className="mt-5 flex items-center gap-3"><span className="flex items-center gap-1 text-sm font-semibold"><Star className="h-4 w-4 fill-sun text-sun" /> {book.rating} / 5</span><span className="text-sm text-muted-foreground">· 18 reviews</span></div><p className="mt-6 text-sm leading-6 text-muted-foreground">{book.description}</p><div className="mt-7 flex items-center justify-between border-t border-line pt-5"><span className="font-serif text-3xl text-ink">{money(book.price)}</span><Button disabled={book.stock === 0} onClick={onAdd}>{book.stock === 0 ? "Out of stock" : <><ShoppingBag /> Add to cart</>}</Button></div></div></div></ModalShell>; }

function CartDrawer({ details, total, onClose, onChange, onCheckout }: { details: (CartLine & { book: Book })[]; total: number; onClose: () => void; onChange: (id: number, amount: number) => void; onCheckout: () => void }) { return <div className="fixed inset-0 z-50 bg-ink/35"><div className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between border-b border-line pb-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Your bag</p><h2 className="mt-1 text-3xl text-ink">Shopping cart</h2></div><Button variant="ghost" size="icon" onClick={onClose} aria-label="Close cart"><X /></Button></div><div className="flex-1 divide-y divide-line overflow-y-auto">{details.length ? details.map(({ book, quantity }) => <div key={book.id} className="flex gap-4 py-5"><div className={`${book.cover} grid h-20 w-16 shrink-0 place-items-center text-cream`}><BookOpen className="h-6 w-6" /></div><div className="min-w-0 flex-1"><p className="font-semibold text-ink">{book.title}</p><p className="mt-1 text-sm text-muted-foreground">{money(book.price)}</p><div className="mt-3 flex items-center gap-2"><Button variant="outline" size="icon" aria-label={`Decrease ${book.title}`} onClick={() => onChange(book.id, -1)}><Minus /></Button><span className="w-5 text-center text-sm">{quantity}</span><Button variant="outline" size="icon" aria-label={`Increase ${book.title}`} onClick={() => onChange(book.id, 1)}><Plus /></Button></div></div><p className="font-semibold text-ink">{money(book.price * quantity)}</p></div>) : <div className="py-20 text-center"><ShoppingBag className="mx-auto mb-4 text-muted-foreground" /><p className="font-serif text-2xl">Your cart is empty</p></div>}</div><div className="border-t border-line pt-5"><div className="mb-4 flex justify-between text-lg"><span className="text-muted-foreground">Total</span><span className="font-semibold text-ink">{money(total)}</span></div><Button className="w-full" disabled={!details.length} onClick={onCheckout}>Proceed to checkout <ArrowRight /></Button><p className="mt-3 text-center text-xs text-muted-foreground">Dummy payment · no real charge</p></div></div></div>; }

const ADMIN_EMAIL = "veermomaya49@gmail.com";

function AccountDialog({ account, onClose, onAuthenticated, onSignedOut }: { account: AccountProfile | null; onClose: () => void; onAuthenticated: (profile: AccountProfile, isAdmin: boolean) => void; onSignedOut: () => void }) {
  const syncAccountFn = useServerFn(syncAccount);
  const [register, setRegister] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const finishSignIn = async () => {
    const result = await syncAccountFn();
    onAuthenticated(result.profile, result.isAdmin);
  };

  const submit = async () => {
    setMessage(null);
    if (adminMode && email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setMessage({ type: "error", text: "This email is not allowed to access the admin dashboard." });
      return;
    }
    if (!email.trim() || !password) {
      setMessage({ type: "error", text: "Please enter your email and password." });
      return;
    }
    setBusy(true);
    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name: name.trim(), phone: phone.trim() }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) {
          setMessage({ type: "success", text: "Account created! Check your email to confirm, then sign in." });
          setRegister(false);
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }
      await finishSignIn();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const googleSignIn = async () => {
    setMessage(null);
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if ("error" in result && result.error) {
      setMessage({ type: "error", text: result.error.message });
      setBusy(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    onSignedOut();
  };

  if (account) {
    return <ModalShell onClose={onClose}><div className="py-4"><span className="grid h-14 w-14 place-items-center rounded-full bg-moss-soft text-moss"><CircleUserRound className="h-7 w-7" /></span><h2 className="mt-4 text-4xl text-ink">{account.name}</h2><p className="mt-1 text-sm text-muted-foreground">{account.email}</p>{account.phone && <p className="mt-1 text-sm text-muted-foreground">{account.phone}</p>}<div className="mt-6 flex gap-3"><Button variant="outline" onClick={signOut}><LogOut /> Sign out</Button><Button onClick={onClose}>Continue browsing <ArrowRight /></Button></div></div></ModalShell>;
  }

  return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">{adminMode ? "Admin access" : "Customer account"}</p><h2 className="mt-2 text-4xl text-ink">{register ? "Join the reading list" : adminMode ? "Admin sign in" : "Welcome back"}</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">{register ? "Create an account to save orders and leave book reviews. Your name, email, and phone are stored securely." : "Sign in to see your profile, order history, and saved books."}</p></div><div className="space-y-4">{register && <><Input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} /><Input placeholder="Phone number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></>}<Input placeholder="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /><Input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} />{message && <p className={`text-sm ${message.type === "error" ? "text-destructive" : "text-moss"}`}>{message.text}</p>}<Button className="w-full" disabled={busy} onClick={() => void submit()}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"} <ArrowRight /></Button>{!adminMode && !register && <Button variant="outline" className="w-full" disabled={busy} onClick={() => void googleSignIn()}>Continue with Google</Button>}</div><div className="mt-6 space-y-2 text-center text-sm text-muted-foreground">{!adminMode && <div>{register ? "Already have an account?" : "New to Bookroom?"} <Button variant="link" className="px-1" onClick={() => { setRegister(!register); setMessage(null); }}>{register ? "Sign in" : "Register"}</Button></div>}<div><Button variant="link" className="px-1" onClick={() => { setAdminMode(!adminMode); setRegister(false); setMessage(null); }}><ShieldCheck className="h-3.5 w-3.5" /> {adminMode ? "Back to customer login" : "Admin login"}</Button></div></div></ModalShell>;
}

function CheckoutDialog({ total, onClose, onComplete }: { total: number; onClose: () => void; onComplete: () => void }) { const [payment, setPayment] = useState("Cash on Delivery"); return <ModalShell onClose={onClose}><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Checkout · demo mode</p><h2 className="mt-2 text-4xl text-ink">Ready to order?</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Add a delivery address and choose a dummy payment method. Nothing will be charged.</p></div><div className="space-y-4"><Input placeholder="Full name" defaultValue="Alex Morgan" /><Input placeholder="Delivery address" defaultValue="42 Reading Lane, Booktown" /><div><label className="mb-2 block text-sm font-medium text-ink">Payment method</label><div className="grid gap-2 sm:grid-cols-3">{["Cash on Delivery", "UPI", "Card"].map((method) => <button key={method} onClick={() => setPayment(method)} className={`border p-3 text-left text-sm transition-colors ${payment === method ? "border-terracotta bg-moss-soft text-moss" : "border-line bg-cream text-muted-foreground hover:border-terracotta"}`}><CreditCard className="mb-2 h-4 w-4" />{method}</button>)}</div></div><div className="mt-5 flex items-center justify-between border-t border-line pt-5"><span className="text-muted-foreground">Order total</span><span className="font-serif text-3xl text-ink">{money(total)}</span></div><Button className="w-full" onClick={onComplete}><Check /> Place order with {payment}</Button></div></ModalShell>; }

function OrderConfirmation({ onClose }: { onClose: () => void }) { return <ModalShell onClose={onClose}><div className="py-8 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-moss-soft text-moss"><Check className="h-8 w-8" /></span><p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-moss">Order placed</p><h2 className="mt-2 text-4xl text-ink">Thanks for your order!</h2><p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">Your order <strong className="text-ink">BR-2026-0043</strong> is confirmed. We’ll move it to Processing shortly.</p><div className="mt-7 border border-line bg-paper-soft p-4 text-left"><div className="flex justify-between text-sm"><span className="text-muted-foreground">Payment</span><span className="font-semibold text-ink">Recorded for demo</span></div><div className="mt-3 flex justify-between text-sm"><span className="text-muted-foreground">Delivery</span><span className="font-semibold text-ink">Order Placed</span></div></div><Button className="mt-6" onClick={onClose}>Continue browsing <ArrowRight /></Button></div></ModalShell>; }