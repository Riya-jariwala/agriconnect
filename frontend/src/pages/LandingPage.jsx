import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaSeedling, FaStore, FaTruck, FaComments,
  FaShieldAlt, FaRupeeSign, FaLeaf, FaUsers,
  FaArrowRight, FaCheckCircle, FaStar
} from 'react-icons/fa';
import { MdAgriculture, MdLocalShipping, MdPayment } from 'react-icons/md';

// ── Navbar ────────────────────────────────────────────────
const Navbar = () => (
  <nav className="bg-white shadow-sm sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="bg-primary-600 text-white p-2 rounded-xl">
            <FaSeedling className="text-xl" />
          </div>
          <span className="font-display font-bold text-xl text-gray-900">
            Agri<span className="text-primary-600">Connect</span>
          </span>
        </div>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features"  className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Features</a>
          <a href="#how"       className="text-gray-600 hover:text-primary-600 font-medium transition-colors">How It Works</a>
          <a href="#benefits"  className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Benefits</a>
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center gap-3">
          <Link to="/login"    className="btn-secondary text-sm py-2 px-4">Login</Link>
          <Link to="/register" className="btn-primary  text-sm py-2 px-4">Get Started</Link>
        </div>
      </div>
    </div>
  </nav>
);

// ── Hero Section ──────────────────────────────────────────
const Hero = () => (
  <section className="bg-gradient-to-br from-primary-50 via-white to-earth-50 py-20 lg:py-28">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {/* Left: Text */}
        <div>
          <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            <FaLeaf />
            India's Farmer-First Marketplace
          </div>

          <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 leading-tight mb-6">
            From <span className="text-primary-600">Farm</span> to{' '}
            <span className="text-earth-600">Retail</span> — Directly
          </h1>

          <p className="text-lg text-gray-600 mb-8 leading-relaxed">
            AgriConnect eliminates brokers and middlemen. Farmers list crops at fair prices,
            retailers buy directly, and both parties win. Real-time tracking, secure payments,
            and direct chat — all in one platform.
          </p>

          <div className="flex flex-wrap gap-4 mb-10">
            <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-3">
              Start Selling / Buying <FaArrowRight />
            </Link>
            <a href="#how" className="btn-secondary flex items-center gap-2 text-base px-8 py-3">
              See How It Works
            </a>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-8">
            {[
              { value: '0%',    label: 'Broker Commission' },
              { value: '100%',  label: 'Direct Transactions' },
              { value: '24/7',  label: 'Platform Support' },
            ].map((s) => (
              <div key={s.label}>
                <div className="font-display text-2xl font-bold text-primary-600">{s.value}</div>
                <div className="text-sm text-gray-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Visual Card */}
        <div className="relative">
          <div className="bg-white rounded-3xl shadow-card-hover p-8 relative z-10">
            {/* Mock UI Preview */}
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary-100 p-3 rounded-xl">
                <MdAgriculture className="text-primary-600 text-2xl" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">Fresh Wheat Listed</div>
                <div className="text-sm text-gray-500">by Rajesh Kumar, Gujarat</div>
              </div>
              <div className="ml-auto badge-success">Live</div>
            </div>

            {/* Crop Card Mock */}
            <div className="bg-primary-50 rounded-2xl p-5 mb-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-bold text-gray-900 text-lg">Premium Wheat</div>
                  <div className="text-sm text-gray-500">500 kg available</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary-700 text-xl">₹22/kg</div>
                  <div className="text-xs text-gray-400 line-through">₹28/kg (broker)</div>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="badge-success">Organic</span>
                <span className="badge-info">Gujarat</span>
              </div>
            </div>

            {/* Order Flow Mock */}
            <div className="flex items-center justify-between text-sm">
              {['Order Placed', 'Confirmed', 'In Transit', 'Delivered'].map((step, i) => (
                <div key={step} className="flex items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                    ${i < 3 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                    {i < 3 ? '✓' : i + 1}
                  </div>
                  {i < 3 && <div className={`w-8 h-0.5 ${i < 2 ? 'bg-primary-600' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-1 text-xs text-gray-400">
              <span>Order</span><span>Confirm</span><span>Transit</span><span>Done</span>
            </div>
          </div>

          {/* Decorative blobs */}
          <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary-200 rounded-full opacity-40 blur-2xl" />
          <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-earth-200 rounded-full opacity-40 blur-2xl" />
        </div>
      </div>
    </div>
  </section>
);

// ── Features Section ──────────────────────────────────────
const features = [
  {
    icon: <FaSeedling className="text-2xl" />,
    color: 'bg-primary-100 text-primary-600',
    title: 'Crop Marketplace',
    desc: 'Farmers list crops with price, quantity, and images. Retailers browse, filter, and buy with a single click.',
  },
  {
    icon: <FaComments className="text-2xl" />,
    color: 'bg-blue-100 text-blue-600',
    title: 'Direct Chat',
    desc: 'Real-time messaging between farmers and retailers per order — no middlemen in communication either.',
  },
  {
    icon: <FaTruck className="text-2xl" />,
    color: 'bg-orange-100 text-orange-600',
    title: 'Transport Tracking',
    desc: 'Track your delivery from farm to store. Live status updates at every stage of the journey.',
  },
  {
    icon: <MdPayment className="text-2xl" />,
    color: 'bg-earth-100 text-earth-600',
    title: 'Order & Payment',
    desc: 'Manage orders end-to-end. Transparent pricing, payment records, and full order history.',
  },
  {
    icon: <FaShieldAlt className="text-2xl" />,
    color: 'bg-purple-100 text-purple-600',
    title: 'Verified Users',
    desc: 'All farmers and retailers are verified on the platform. Admin oversight ensures trust and safety.',
  },
  {
    icon: <FaRupeeSign className="text-2xl" />,
    color: 'bg-green-100 text-green-600',
    title: 'Fair Pricing',
    desc: 'No broker markup. Farmers earn more, retailers pay less. Price is set directly by the farmer.',
  },
];

const Features = () => (
  <section id="features" className="py-20 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-14">
        <h2 className="font-display text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
          Everything You Need in One Platform
        </h2>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          AgriConnect brings together all tools farmers and retailers need to transact directly, safely, and efficiently.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f) => (
          <div key={f.title} className="card-hover group">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
              {f.icon}
            </div>
            <h3 className="font-display font-bold text-lg text-gray-900 mb-2">{f.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ── How It Works ──────────────────────────────────────────
const steps = [
  { num: '01', role: 'Farmer', title: 'Register & List Crops', desc: 'Sign up as a farmer. Add your crops with price, quantity, location, and photos.' , color: 'primary' },
  { num: '02', role: 'Retailer', title: 'Browse & Place Order', desc: 'Retailers browse the marketplace, find the best prices, and place orders directly.', color: 'earth' },
  { num: '03', role: 'Both', title: 'Chat & Confirm', desc: 'Farmer and retailer chat directly to confirm order details, quantity, and delivery.', color: 'blue' },
  { num: '04', role: 'Platform', title: 'Track & Deliver', desc: 'Assign transport, track delivery live, and mark as delivered. Both get notified.', color: 'orange' },
];

const HowItWorks = () => (
  <section id="how" className="py-20 bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-14">
        <h2 className="font-display text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
          How AgriConnect Works
        </h2>
        <p className="text-gray-500 text-lg">Four simple steps from farm to retail shelf</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((s, i) => (
          <div key={s.num} className="card text-center relative">
            {i < steps.length - 1 && (
              <div className="hidden lg:block absolute top-10 -right-3 text-gray-300 text-2xl z-10">→</div>
            )}
            <div className="font-display text-5xl font-bold text-gray-100 mb-2">{s.num}</div>
            <div className="badge-success mb-3 mx-auto w-fit">{s.role}</div>
            <h3 className="font-display font-bold text-gray-900 mb-2">{s.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ── Benefits Section ──────────────────────────────────────
const Benefits = () => (
  <section id="benefits" className="py-20 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-2 gap-16 items-center">

        {/* Farmer Benefits */}
        <div>
          <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            <FaSeedling /> For Farmers
          </div>
          <h2 className="font-display text-3xl font-bold text-gray-900 mb-6">
            Earn More, Sell Smarter
          </h2>
          {[
            'Set your own price — no broker dictating rates',
            'Direct communication with retailers',
            'Track all your orders and payments in one place',
            'List multiple crops with photos and descriptions',
            'Get notified instantly when orders are placed',
          ].map((b) => (
            <div key={b} className="flex items-start gap-3 mb-4">
              <FaCheckCircle className="text-primary-500 mt-0.5 flex-shrink-0" />
              <span className="text-gray-600">{b}</span>
            </div>
          ))}
          <Link to="/register" className="btn-primary mt-4 inline-flex items-center gap-2">
            Join as Farmer <FaArrowRight />
          </Link>
        </div>

        {/* Retailer Benefits */}
        <div>
          <div className="inline-flex items-center gap-2 bg-earth-100 text-earth-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            <FaStore /> For Retailers
          </div>
          <h2 className="font-display text-3xl font-bold text-gray-900 mb-6">
            Buy Fresh, Pay Fair
          </h2>
          {[
            'Access crops directly from hundreds of farmers',
            'Compare prices without broker markups',
            'Real-time delivery tracking for every order',
            'Direct chat with farmers for custom requirements',
            'Full order history and payment records',
          ].map((b) => (
            <div key={b} className="flex items-start gap-3 mb-4">
              <FaCheckCircle className="text-earth-500 mt-0.5 flex-shrink-0" />
              <span className="text-gray-600">{b}</span>
            </div>
          ))}
          <Link to="/register" className="btn-earth mt-4 inline-flex items-center gap-2">
            Join as Retailer <FaArrowRight />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

// ── CTA Section ───────────────────────────────────────────
const CTA = () => (
  <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800">
    <div className="max-w-4xl mx-auto px-4 text-center">
      <FaSeedling className="text-white text-5xl mx-auto mb-6 opacity-80" />
      <h2 className="font-display text-3xl lg:text-4xl font-bold text-white mb-4">
        Ready to Eliminate the Middleman?
      </h2>
      <p className="text-primary-100 text-lg mb-8">
        Join AgriConnect today. Free to sign up. No broker commissions. Ever.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link to="/register" className="bg-white text-primary-700 font-bold px-8 py-3 rounded-xl hover:bg-primary-50 transition-colors inline-flex items-center gap-2">
          Create Free Account <FaArrowRight />
        </Link>
        <Link to="/login" className="border-2 border-white text-white font-bold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors">
          Already have an account?
        </Link>
      </div>
    </div>
  </section>
);

// ── Footer ────────────────────────────────────────────────
const Footer = () => (
  <footer className="bg-gray-900 text-gray-400 py-10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="bg-primary-600 text-white p-2 rounded-xl">
            <FaSeedling className="text-lg" />
          </div>
          <span className="font-display font-bold text-white text-lg">
            Agri<span className="text-primary-400">Connect</span>
          </span>
        </div>
        <p className="text-sm">© 2024 AgriConnect. Built to empower India's farmers.</p>
        <div className="flex items-center gap-2 text-sm">
          <FaUsers className="text-primary-400" />
          <span>Farmer · Retailer · Admin</span>
        </div>
      </div>
    </div>
  </footer>
);

// ── Main Landing Page ─────────────────────────────────────
const LandingPage = () => (
  <div className="min-h-screen">
    <Navbar />
    <Hero />
    <Features />
    <HowItWorks />
    <Benefits />
    <CTA />
    <Footer />
  </div>
);

export default LandingPage;
