import { Navbar } from './Navbar.jsx';

export function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-[#94A3B8]">
        EventPass — Event Ticket Booking System
      </footer>
    </div>
  );
}
