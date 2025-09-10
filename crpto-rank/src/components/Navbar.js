import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  FaHome, 
  FaChartLine, 
  FaSignInAlt, 
  FaUserPlus, 
  FaUserCircle,
  FaSignOutAlt,
  FaCog
} from "react-icons/fa";

const Navbar = () => {
  const [show, setShow] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();

  // Check if user is logged in (you would typically get this from context or state management)
  useEffect(() => {
    // For demo purposes, let's check if token exists in localStorage
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setUserMenuOpen(false);
    // Redirect to home page after logout
    window.location.href = "/";
  };

  const closeMenu = () => {
    setShow(false);
    setUserMenuOpen(false);
  };

  // Check if a nav link is active
  const isActive = (path) => {
    return location.pathname === path ? "active" : "";
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center fw-bold" to="/" onClick={closeMenu}>
            <FaChartLine className="me-2" />
            CryptoTrack
          </Link>
          
          <button 
            className="navbar-toggler" 
            type="button" 
            onClick={() => setShow(!show)}
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className={`collapse navbar-collapse ${show ? "show" : ""}`}>
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <Link 
                  className={`nav-link d-flex align-items-center ${isActive("/")}`} 
                  to="/" 
                  onClick={closeMenu}
                >
                  <FaHome className="me-1" />
                  Home
                </Link>
              </li>
              
              {isLoggedIn && (
                <li className="nav-item">
                  <Link 
                    className={`nav-link d-flex align-items-center ${isActive("/dashboard")}`} 
                    to="/dashboard" 
                    onClick={closeMenu}
                  >
                    <FaChartLine className="me-1" />
                    Dashboard
                  </Link>
                </li>
              )}
            </ul>
            
            <ul className="navbar-nav ms-auto">
              {!isLoggedIn ? (
                <>
                  <li className="nav-item">
                    <Link 
                      className={`nav-link d-flex align-items-center ${isActive("/login")}`} 
                      to="/login" 
                      onClick={closeMenu}
                    >
                      <FaSignInAlt className="me-1" />
                      Login
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link 
                      className={`nav-link d-flex align-items-center ${isActive("/signup")}`} 
                      to="/signup" 
                      onClick={closeMenu}
                    >
                      <FaUserPlus className="me-1" />
                      Signup
                    </Link>
                  </li>
                  <li className="nav-item d-lg-none">
                    <Link 
                      className={`nav-link d-flex align-items-center ${isActive("/dashboard")}`} 
                      to="/dashboard" 
                      onClick={closeMenu}
                    >
                      <FaChartLine className="me-1" />
                      Dashboard
                    </Link>
                  </li>
                </>
              ) : (
                <li className="nav-item dropdown">
                  <button 
                    className="btn btn-link nav-link d-flex align-items-center dropdown-toggle"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    aria-expanded={userMenuOpen}
                  >
                    <FaUserCircle className="me-1" />
                    User
                  </button>
                  
                  <div className={`dropdown-menu dropdown-menu-end ${userMenuOpen ? "show" : ""}`}>
                    <div className="dropdown-header px-3 py-2">Welcome back!</div>
                    <Link 
                      className="dropdown-item d-flex align-items-center" 
                      to="/profile"
                      onClick={closeMenu}
                    >
                      <FaUserCircle className="me-2" />
                      Profile
                    </Link>
                    <Link 
                      className="dropdown-item d-flex align-items-center" 
                      to="/settings"
                      onClick={closeMenu}
                    >
                      <FaCog className="me-2" />
                      Settings
                    </Link>
                    <div className="dropdown-divider"></div>
                    <button 
                      className="dropdown-item d-flex align-items-center" 
                      onClick={handleLogout}
                    >
                      <FaSignOutAlt className="me-2" />
                      Logout
                    </button>
                  </div>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* Overlay for mobile menu when open */}
      {show && (
        <div 
          className="mobile-menu-overlay" 
          onClick={() => setShow(false)}
        />
      )}

      <style jsx>{`
        .navbar {
          padding: 0.5rem 0;
        }
        
        .navbar-brand {
          font-size: 1.5rem;
        }
        
        .nav-link {
          transition: all 0.2s ease;
          padding: 0.5rem 1rem !important;
          border-radius: 4px;
          margin: 0.1rem 0;
        }
        
        .nav-link:hover, .nav-link.active {
          background-color: rgba(255, 255, 255, 0.1);
        }
        
        .dropdown-menu {
          background-color: #343a40;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .dropdown-item {
          color: rgba(255, 255, 255, 0.75);
          transition: all 0.2s ease;
        }
        
        .dropdown-item:hover {
          background-color: rgba(255, 255, 255, 0.1);
          color: white;
        }
        
        .dropdown-header {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.85rem;
        }
        
        .mobile-menu-overlay {
          position: fixed;
          top: 56px;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          z-index: 1040;
        }
        
        @media (min-width: 992px) {
          .mobile-menu-overlay {
            display: none;
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;