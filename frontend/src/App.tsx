import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import POS from './pages/POS';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';

import './App.css';

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/" element={<POS />} />

                <Route
                    path="/inventory"
                    element={<Inventory />}
                />

                <Route
                    path="/reports"
                    element={<Reports />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;