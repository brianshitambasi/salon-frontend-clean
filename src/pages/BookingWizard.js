import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { serviceAPI, staffAPI, bookingAPI } from '../services/api';
import { Container, Row, Col, Card, Button, Alert, Spinner } from 'react-bootstrap';

const BookingWizard = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    serviceAPI.getAll().then(res => setServices(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedService) {
      staffAPI.getAll().then(res => {
        const relevant = res.data.filter(s => s.serviceIds.includes(selectedService._id));
        setStaff(relevant);
      }).catch(console.error);
    }
  }, [selectedService]);

  useEffect(() => {
    if (selectedStaff && selectedDate && selectedService) {
      setLoading(true);
      bookingAPI.getAvailableSlots({
        staffId: selectedStaff._id,
        date: selectedDate,
        serviceId: selectedService._id
      }).then(res => {
        setAvailableSlots(res.data.slots);
        setLoading(false);
      }).catch(err => {
        setError('Failed to load slots');
        setLoading(false);
      });
    }
  }, [selectedStaff, selectedDate, selectedService]);

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setStep(2);
  };

  const handleStaffSelect = (staffMember) => {
    setSelectedStaff(staffMember);
    setStep(3);
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setSelectedSlot('');
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
  };

  const handleConfirmBooking = async () => {
    try {
      await bookingAPI.create({
        serviceId: selectedService._id,
        staffId: selectedStaff._id,
        date: selectedDate,
        startTime: selectedSlot,
      });
      navigate('/my-bookings');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    }
  };

  if (step === 1) {
    return (
      <Container>
        <h1 className="mb-4">Select a Service</h1>
        <Row>
          {services.map(s => (
            <Col md={4} key={s._id} className="mb-3">
              <Card className="h-100 cursor-pointer" onClick={() => handleServiceSelect(s)} style={{ cursor: 'pointer' }}>
                <Card.Body>
                  <Card.Title>{s.name}</Card.Title>
                  <Card.Text>${s.price} / {s.durationMinutes} min</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    );
  }

  if (step === 2) {
    return (
      <Container>
        <h1 className="mb-4">Choose a Stylist</h1>
        <Row>
          {staff.map(s => (
            <Col md={4} key={s._id} className="mb-3">
              <Card className="h-100 cursor-pointer" onClick={() => handleStaffSelect(s)} style={{ cursor: 'pointer' }}>
                <Card.Body>
                  <Card.Title>{s.name}</Card.Title>
                  <Card.Text>{s.role}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    );
  }

  if (step === 3) {
    return (
      <Container>
        <h1 className="mb-4">Pick Date & Time</h1>
        <div className="mb-4">
          <label className="form-label">Select Date</label>
          <input type="date" className="form-control" value={selectedDate} onChange={handleDateChange} min={new Date().toISOString().split('T')[0]} />
        </div>
        {loading && <div className="text-center"><Spinner animation="border" /></div>}
        {!loading && selectedDate && (
          <div>
            <h3 className="mb-3">Available times:</h3>
            <div className="d-flex flex-wrap gap-2">
              {availableSlots.map(slot => (
                <Button key={slot} variant={selectedSlot === slot ? 'primary' : 'outline-secondary'} onClick={() => handleSlotSelect(slot)}>
                  {slot}
                </Button>
              ))}
            </div>
          </div>
        )}
        {selectedSlot && (
          <Button className="mt-4" variant="success" onClick={() => setStep(4)}>Continue</Button>
        )}
        {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="mb-4">Confirm Booking</h1>
      <Card className="mb-4">
        <Card.Body>
          <p><strong>Service:</strong> {selectedService.name}</p>
          <p><strong>Stylist:</strong> {selectedStaff.name}</p>
          <p><strong>Date:</strong> {selectedDate}</p>
          <p><strong>Time:</strong> {selectedSlot}</p>
          <p><strong>Price:</strong> ${selectedService.price}</p>
        </Card.Body>
      </Card>
      <Button variant="success" onClick={handleConfirmBooking}>Confirm Booking</Button>
    </Container>
  );
};

export default BookingWizard;
