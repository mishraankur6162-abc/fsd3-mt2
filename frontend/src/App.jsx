import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import ReportItem from './pages/ReportItem';
import BrowseItems from './pages/BrowseItems';
import ItemDetails from './pages/ItemDetails';

function NotFoundPage() {
  return (
    <div className="container page">
      <div className="empty-state">
        <h1 className="empty-state__title">Page Not Found</h1>
        <p className="empty-state__text">
          The page you requested does not exist in the Campus Lost &amp; Found Portal.
        </p>
        <div className="empty-state__actions">
          <Link to="/" className="btn btn--primary">
            Go to Dashboard
          </Link>
          <Link to="/items" className="btn btn--secondary">
            Browse Items
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/report" element={<ReportItem />} />
            <Route path="/items" element={<BrowseItems />} />
            <Route path="/items/:id" element={<ItemDetails />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
