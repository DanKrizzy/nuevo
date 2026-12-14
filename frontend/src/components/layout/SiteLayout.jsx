import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import CompareBar from '../property/CompareBar.jsx';

export default function SiteLayout() {
  return (
    <div className="flex min-h-[100svh] flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <CompareBar />
    </div>
  );
}
