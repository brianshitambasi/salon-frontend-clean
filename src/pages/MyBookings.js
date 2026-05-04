import { useEffect, useState } from 'react';
import { bookingAPI } from '../services/api';
import { Container, Card, Button, Badge, Row, Col, Spinner } from 'react-bootstrap';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = () => {
    bookingAPI.getMyBookings()
      .then(res => setBookings(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const cancelBooking = async (id) => {
    if (window.confirm('Cancel this booking?')) {
      await bookingAPI.cancel(id);
      fetchBookings();
    }
  };

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container>
      <h1 className="mb-4">My Bookings</h1>
      {bookings.length === 0 && <p>No bookings yet.</p>}
      <Row>
        {bookings.map(b => (
          <Col md={6} lg={4} key={b._id} className="mb-3">
            <Card>
              <Card.Body>
                <div className="d-flex justify-content-between mb-3">
                  <Badge bg={b.status === 'confirmed' ? 'success' : b.status === 'cancelled' ? 'danger' : 'warning'}>
                    {b.status}
                  </Badge>
                </div>
                <h5>{b.serviceId?.name}</h5>
                <p>Stylist: {b.staffId?.name}</p>
                <p>Date: {b.date} at {b.startTime}</p>
                <p>Price: ${b.serviceId?.price}</p>
                {b.status === 'pending' && (
                  <Button variant="danger" size="sm" onClick={() => cancelBooking(b._id)}>Cancel</Button>
                )}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default MyBookings;
