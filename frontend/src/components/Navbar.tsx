import { NavLink } from 'react-router-dom';

function Navbar() {
    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <h2>StockGuard POS</h2>
                <span>Protect every sale.</span>
            </div>

            <div className="navbar-links">
                <NavLink to="/" end>
                    Point of Sale
                </NavLink>

                <NavLink to="/inventory">
                    Inventory
                </NavLink>

                <NavLink to="/reports">
                    Reports
                </NavLink>
            </div>

            <div className="navbar-user">
                Demo Employee
            </div>
        </nav>
    );
}

export default Navbar;