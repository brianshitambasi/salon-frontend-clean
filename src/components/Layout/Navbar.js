import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Navbar as BsNavbar, Nav, Container, Dropdown } from 'react-bootstrap';
import {
  FaHome, FaCut, FaCalendarAlt, FaBook, FaStar,
  FaMapMarkerAlt, FaCamera, FaUsers, FaUser, FaCog, FaSignOutAlt
} from 'react-icons/fa';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BsNavbar bg="primary" variant="dark" expand="lg" className="shadow-sm">
      <Container>
        <BsNavbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <FaCut className="me-2" />
          Salon Bliss
        </BsNavbar.Brand>
        <BsNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BsNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {/* Public links - everyone can see */}
            <Nav.Link as={Link} to="/"><FaHome className="me-1" /> Home</Nav.Link>
            <Nav.Link as={Link} to="/services">Services</Nav.Link>
            <Nav.Link as={Link} to="/staff"><FaUsers className="me-1" /> Stylists</Nav.Link>
            <Nav.Link as={Link} to="/gallery"><FaCamera className="me-1" /> Gallery</Nav.Link>
            <Nav.Link as={Link} to="/reviews"><FaStar className="me-1" /> Reviews</Nav.Link>
            <Nav.Link as={Link} to="/location"><FaMapMarkerAlt className="me-1" /> Location</Nav.Link>

            {/* Customer only links (requires login) */}
            {user && (
              <>
                <Nav.Link as={Link} to="/booking"><FaCalendarAlt className="me-1" /> Book Now</Nav.Link>
                <Nav.Link as={Link} to="/my-bookings"><FaBook className="me-1" /> My Bookings</Nav.Link>
              </>
            )}

            {/* Admin only links */}
            {isAdmin && (
              <Nav.Link as={Link} to="/admin"><FaCog className="me-1" /> Admin</Nav.Link>
            )}

            {/* Auth buttons */}
            {user ? (
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-light" size="sm" className="ms-2">
                  <FaUser className="me-1" /> {user.name.split(' ')[0]}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={handleLogout}>
                    <FaSignOutAlt className="me-2" /> Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">Login</Nav.Link>
                <Nav.Link as={Link} to="/register">Register</Nav.Link>
              </>
            )}
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
};

export default Navbar;
