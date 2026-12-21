import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ToastContainer from './components/ToastContainer';
import { AppDataProvider } from './context/AppDataContext';
import BrowseEvents from './pages/BrowseEvents';
import EventDetails from './pages/EventDetails';
import Home from './pages/Home';
import MyRegistrations from './pages/MyRegistrations';
import NotFound from './pages/NotFound';
import OrganizerDashboard from './pages/OrganizerDashboard';
import Register from './pages/Register';

function App() {
  return (
    <AppDataProvider>
      <BrowserRouter>
        <div className="app-wrapper">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/events" element={<BrowseEvents />} />
              <Route path="/events/:id" element={<EventDetails />} />
              <Route path="/register" element={<Register />} />
              <Route path="/register/:id" element={<Register />} />
              <Route path="/my-registrations" element={<MyRegistrations />} />
              <Route path="/organizer" element={<OrganizerDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
          <ToastContainer />
        </div>
      </BrowserRouter>
    </AppDataProvider>
  );
}

export default App;
