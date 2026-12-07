import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { FoodBridgeProvider } from './context/FoodBridgeContext';
import { DonatePage } from './pages/DonatePage';
import { DonationDetailsPage } from './pages/DonationDetailsPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { MyDonationsPage } from './pages/MyDonationsPage';
import { ProfilePage } from './pages/ProfilePage';

export function App() {
  return (
    <FoodBridgeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/donate" element={<DonatePage />} />
            <Route path="/donations/:id" element={<DonationDetailsPage />} />
            <Route path="/my-donations" element={<MyDonationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FoodBridgeProvider>
  );
}

export default App;
