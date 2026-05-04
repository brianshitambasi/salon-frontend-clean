import { useEffect, useState } from 'react';
import { salonInfoAPI } from '../services/api';
import { Container, Row, Col, Card, Spinner } from 'react-bootstrap';
import { FaPhone, FaEnvelope, FaFacebook, FaInstagram, FaTwitter } from 'react-icons/fa';

const LocationPage = () => {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    salonInfoAPI.get()
      .then(res => setInfo(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="py-4">
      <h2 className="mb-4 text-center">Our Location</h2>
      <Row>
        <Col md={6} className="mb-4">
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <h4>Visit Us</h4>
              <hr />
              <p><strong>Address:</strong> {info?.address}</p>
              <p><FaPhone className="me-2 text-primary" /> {info?.phone}</p>
              <p><FaEnvelope className="me-2 text-primary" /> {info?.email}</p>
              <h5 className="mt-4">Working Hours</h5>
              {info?.workingHours && Object.entries(info.workingHours).map(([day, hours]) => (
                <div key={day} className="d-flex justify-content-between">
                  <span className="text-capitalize">{day}:</span>
                  <span>{hours}</span>
                </div>
              ))}
              <h5 className="mt-4">Follow Us</h5>
              <div className="d-flex gap-3">
                {info?.socialMedia?.facebook && <a href={info.socialMedia.facebook} target="_blank" rel="noopener noreferrer"><FaFacebook size={24} /></a>}
                {info?.socialMedia?.instagram && <a href={info.socialMedia.instagram} target="_blank" rel="noopener noreferrer"><FaInstagram size={24} /></a>}
                {info?.socialMedia?.twitter && <a href={info.socialMedia.twitter} target="_blank" rel="noopener noreferrer"><FaTwitter size={24} /></a>}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} className="mb-4">
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <iframe
                title="Salon Location"
                src={`https://maps.google.com/maps?q=${info?.coordinates?.lat},${info?.coordinates?.lng}&z=15&output=embed`}
                width="100%"
                height="400"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
              />
              <div className="mt-3">
                <a 
                  href={`https://www.google.com/maps/dir/?api=1&destination=${info?.coordinates?.lat},${info?.coordinates?.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary w-100"
                >
                  Get Directions
                </a>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LocationPage;
