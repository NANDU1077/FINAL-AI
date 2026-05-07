import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Conversation from './pages/Conversation';
import Phrasebook from './pages/Phrasebook';
import History from './pages/History';
import Auth from './pages/Auth';
import Profile from './pages/Profile';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="conversation" element={<Conversation />} />
          <Route path="phrasebook" element={<Phrasebook />} />
          <Route path="history" element={<History />} />
          <Route path="auth" element={<Auth />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
