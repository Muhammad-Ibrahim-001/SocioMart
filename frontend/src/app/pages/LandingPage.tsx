// app/pages/LandingPage.tsx
import { Link } from 'react-router';
import { Store, Clock, Shield, Truck, Star, ChevronRight } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/button';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
                <Store className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-semibold text-gray-900">SocioMart</span>
            </div>

            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/signup">
                <Button className="bg-teal-500 hover:bg-teal-600 text-white">Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-50 via-blue-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
                Order Daily Essentials from Your Society Shops
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Connect with local shops and services within your housing society. Fresh products delivered right to your doorstep.
              </p>
              <div className="flex items-center space-x-4">
                <Link to="/signup">
                  <Button className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-6 text-lg">
                    Get Started
                  </Button>
                </Link>
                <Link to="/vendor-signup">
                  <Button variant="outline" className="px-8 py-6 text-lg">
                    Register Your Shop
                  </Button>
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="aspect-square bg-gradient-to-br from-teal-100 to-blue-100 rounded-xl flex items-center justify-center">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-32 h-32 bg-white rounded-full shadow-lg mb-4">
                    <Store className="w-16 h-16 text-teal-500" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-12 h-12 bg-white rounded-full shadow flex items-center justify-center">
                        <Truck className="w-6 h-6 text-teal-500" />
                      </div>
                      <div className="text-2xl text-teal-500">→</div>
                      <div className="w-16 h-16 bg-teal-500 rounded-lg shadow flex items-center justify-center">
                        <span className="text-3xl">🏠</span>
                      </div>
                    </div>
                    <p className="text-gray-600 font-medium">Fast Delivery Within Society</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose SocioMart?</h2>
            <p className="text-xl text-gray-600">Simple, convenient, and trusted by your community</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Store,  color: 'teal',   title: 'Local Shops',     desc: 'Support local businesses within your society and get fresh products' },
              { icon: Clock,  color: 'blue',   title: 'Quick Delivery',  desc: 'Fast delivery within your society - order today, receive today' },
              { icon: Shield, color: 'green',  title: 'Safe & Secure',   desc: 'Trusted vendors from your own society ensure quality and safety' },
              { icon: Star,   color: 'purple', title: 'Easy to Use',     desc: 'Simple interface designed for everyone, including elderly residents' },
            ].map(({ icon: Icon, color, title, desc }) => (
              <div key={title} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-100">
                <div className={`w-14 h-14 bg-${color}-100 rounded-lg flex items-center justify-center mb-4`}>
                  <Icon className={`w-7 h-7 text-${color}-600`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vendor CTA */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Own a shop in the society?</h2>
              <p className="text-gray-600">Register as a vendor and start receiving orders from residents digitally.</p>
            </div>
            <Link to="/vendor-signup" className="flex-shrink-0">
              <Button className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-3 flex items-center gap-2">
                Register Your Shop <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-teal-500 to-blue-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-teal-50 mb-8">
            Join your neighbors and start ordering from local shops today
          </p>
          <Link to="/signup">
            <Button className="bg-white text-teal-600 hover:bg-gray-100 px-8 py-6 text-lg">
              Start Shopping Now
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}