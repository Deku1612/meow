import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-rose-900 text-rose-100 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🧼</span>
              <span className="font-serif text-xl font-semibold text-white">Khushi Enterprise</span>
            </div>
            <p className="text-rose-300 text-sm leading-relaxed">Handcrafted natural soaps made with love. Pure ingredients for pure skin.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm text-rose-300">
              <Link to="/shop" className="hover:text-white transition-colors">Shop</Link>
              <Link to="/build" className="hover:text-white transition-colors">Build Custom Soap</Link>
              <Link to="/recommend" className="hover:text-white transition-colors">Skin Quiz</Link>
              <Link to="/support" className="hover:text-white transition-colors">Help & Support</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Account</h4>
            <div className="flex flex-col gap-2 text-sm text-rose-300">
              <Link to="/login" className="hover:text-white transition-colors">Login / Register</Link>
              <Link to="/orders" className="hover:text-white transition-colors">My Orders</Link>
              <Link to="/profile" className="hover:text-white transition-colors">Profile</Link>
              <Link to="/policy" className="hover:text-white transition-colors">Legal & Policies</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Contact</h4>
            <div className="flex flex-col gap-2 text-sm text-rose-300">
              <p>📍 Ahmedabad, Gujarat, India</p>
              <p>📧 hello@khushienterprise.com</p>
              <p>📞 +91 98765 43210</p>
            </div>
          </div>
        </div>
        <hr className="border-rose-800 my-8" />
        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-rose-400">
          <p>© 2024 Khushi Enterprise. All rights reserved.</p>
          <p className="mt-2 md:mt-0">Made with ❤️ in India</p>
        </div>
      </div>
    </footer>
  );
}
