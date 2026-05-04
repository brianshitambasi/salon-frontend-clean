import { useState, useEffect } from 'react';
import { serviceAPI, staffAPI, bookingAPI } from '../services/api';
import { Button, Table, Form, Card, Alert, Container, Row, Col, Tabs, Tab } from 'react-bootstrap';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('services');
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchServices = async () => {
    try {
      const res = await serviceAPI.getAll();
      setServices(res.data);
    } catch (err) {
      console.error(err);
    }
  };
  
  const fetchStaff = async () => {
    try {
      const res = await staffAPI.getAll();
      setStaff(res.data);
    } catch (err) {
      console.error(err);
    }
  };
  
  const fetchBookings = async () => {
    try {
      const res = await bookingAPI.adminGetAll();
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchServices();
    fetchStaff();
    fetchBookings();
  }, []);

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (editing && editing._id) {
        await serviceAPI.update(editing._id, form);
        setEditing(null);
      } else {
        await serviceAPI.create(form);
      }
      setForm({});
      await fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving service');
    }
    setLoading(false);
  };

  const deleteService = async (id) => {
    if (window.confirm('Delete this service?')) {
      await serviceAPI.delete(id);
      await fetchServices();
    }
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const staffData = {
        name: form.name,
        role: form.role,
        bio: form.bio || '',
        imageUrl: form.imageUrl || '',
        serviceIds: form.serviceIds || [],
        workingHours: {
          start: form.workingHours?.start || '09:00',
          end: form.workingHours?.end || '18:00'
        }
      };
      if (editing && editing._id) {
        await staffAPI.update(editing._id, staffData);
        setEditing(null);
      } else {
        await staffAPI.create(staffData);
      }
      setForm({});
      await fetchStaff();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving staff');
    }
    setLoading(false);
  };

  const deleteStaff = async (id) => {
    if (window.confirm('Delete this staff member?')) {
      await staffAPI.delete(id);
      await fetchStaff();
    }
  };

  const updateBookingStatus = async (id, status) => {
    await bookingAPI.adminUpdateStatus(id, status);
    await fetchBookings();
  };

  const ServicesTab = () => (
    <div>
      <h3>Manage Services</h3>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="mb-4">
        <Card.Body>
          <Form onSubmit={handleServiceSubmit}>
            <Row>
              <Col md={3}>
                <Form.Control 
                  type="text" 
                  placeholder="Name" 
                  value={form.name || ''} 
                  onChange={e => setForm({...form, name: e.target.value})} 
                  required 
                />
              </Col>
              <Col md={3}>
                <Form.Control 
                  type="text" 
                  placeholder="Description" 
                  value={form.description || ''} 
                  onChange={e => setForm({...form, description: e.target.value})} 
                />
              </Col>
              <Col md={2}>
                <Form.Control 
                  type="number" 
                  placeholder="Price" 
                  value={form.price || ''} 
                  onChange={e => setForm({...form, price: e.target.value})} 
                  required 
                />
              </Col>
              <Col md={2}>
                <Form.Control 
                  type="number" 
                  placeholder="Duration (min)" 
                  value={form.durationMinutes || ''} 
                  onChange={e => setForm({...form, durationMinutes: e.target.value})} 
                  required 
                />
              </Col>
              <Col md={2}>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editing ? 'Update' : 'Create')}
                </Button>
                {editing && (
                  <Button 
                    variant="secondary" 
                    className="ms-2" 
                    onClick={() => { setEditing(null); setForm({}); }}
                  >
                    Cancel
                  </Button>
                )}
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Name</th>
            <th>Price</th>
            <th>Duration</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {services.map(s => (
            <tr key={s._id}>
              <td>{s.name}</td>
              <td>${s.price}</td>
              <td>{s.durationMinutes} min</td>
              <td>
                <Button size="sm" variant="warning" className="me-2" onClick={() => { setEditing(s); setForm(s); }}>
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => deleteService(s._id)}>
                  Delete
                </Button>
              </td>
            </tr>
          ))}
          {services.length === 0 && (
            <tr>
              <td colSpan="4" className="text-center text-muted">No services yet. Create one above.</td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );

  const StaffTab = () => (
    <div>
      <h3>Manage Staff</h3>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="mb-4">
        <Card.Body>
          <Form onSubmit={handleStaffSubmit}>
            <Row>
              <Col md={4}>
                <Form.Control 
                  type="text" 
                  placeholder="Name" 
                  value={form.name || ''} 
                  onChange={e => setForm({...form, name: e.target.value})} 
                  required 
                />
              </Col>
              <Col md={4}>
                <Form.Control 
                  type="text" 
                  placeholder="Role" 
                  value={form.role || ''} 
                  onChange={e => setForm({...form, role: e.target.value})} 
                  required 
                />
              </Col>
              <Col md={2}>
                <Form.Control 
                  type="text" 
                  placeholder="Start (09:00)" 
                  value={form.workingHours?.start || ''} 
                  onChange={e => setForm({...form, workingHours: {...form.workingHours, start: e.target.value}})} 
                  required 
                />
              </Col>
              <Col md={2}>
                <Form.Control 
                  type="text" 
                  placeholder="End (18:00)" 
                  value={form.workingHours?.end || ''} 
                  onChange={e => setForm({...form, workingHours: {...form.workingHours, end: e.target.value}})} 
                  required 
                />
              </Col>
              <Col md={12} className="mt-2">
                <Form.Control 
                  as="textarea" 
                  placeholder="Bio" 
                  rows={2}
                  value={form.bio || ''} 
                  onChange={e => setForm({...form, bio: e.target.value})} 
                />
              </Col>
              <Col md={12} className="mt-3">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editing ? 'Update' : 'Create')}
                </Button>
                {editing && (
                  <Button 
                    variant="secondary" 
                    className="ms-2" 
                    onClick={() => { setEditing(null); setForm({}); }}
                  >
                    Cancel
                  </Button>
                )}
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Hours</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {staff.map(s => (
            <tr key={s._id}>
              <td>{s.name}</td>
              <td>{s.role}</td>
              <td>{s.workingHours?.start} - {s.workingHours?.end}</td>
              <td>
                <Button size="sm" variant="warning" className="me-2" onClick={() => { setEditing(s); setForm(s); }}>
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => deleteStaff(s._id)}>
                  Delete
                </Button>
              </td>
            </tr>
          ))}
          {staff.length === 0 && (
            <tr>
              <td colSpan="4" className="text-center text-muted">No staff yet. Add your first stylist above.</td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );

  const BookingsTab = () => (
    <div>
      <h3>Manage Bookings</h3>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Service</th>
            <th>Staff</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map(b => (
            <tr key={b._id}>
              <td>{b.customerId?.name}</td>
              <td>{b.serviceId?.name}</td>
              <td>{b.staffId?.name}</td>
              <td>{b.date}</td>
              <td>{b.startTime}</td>
              <td>{b.status}</td>
              <td>
                <Form.Select 
                  size="sm" 
                  onChange={e => updateBookingStatus(b._id, e.target.value)} 
                  defaultValue={b.status}
                  style={{ width: '120px' }}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </Form.Select>
              </td>
            </tr>
          ))}
          {bookings.length === 0 && (
            <tr>
              <td colSpan="7" className="text-center text-muted">No bookings yet.</td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );

  return (
    <Container>
      <h2>Admin Dashboard</h2>
      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-3">
        <Tab eventKey="services" title="Services">
          <ServicesTab />
        </Tab>
        <Tab eventKey="staff" title="Staff">
          <StaffTab />
        </Tab>
        <Tab eventKey="bookings" title="Bookings">
          <BookingsTab />
        </Tab>
      </Tabs>
    </Container>
  );
};

export default AdminDashboard;
