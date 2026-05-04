import { useEffect, useState } from 'react';
import { reviewAPI } from '../services/api';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { FaStar, FaUser } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ average: 0, total: 0, distribution: {} });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reviewsRes, statsRes] = await Promise.all([
        reviewAPI.getAll(),
        reviewAPI.getStats()
      ]);
      setReviews(reviewsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to leave a review');
      return;
    }
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    try {
      await reviewAPI.create({ rating, comment });
      toast.success('Review submitted!');
      setRating(0);
      setComment('');
      fetchData();
    } catch (err) {
      toast.error('Failed to submit review');
    }
  };

  const handleRatingClick = (value) => {
    setRating(value);
  };

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="py-4">
      <h2 className="mb-4 text-center">Customer Reviews</h2>

      <Row className="mb-5">
        <Col md={4} className="text-center">
          <h1 className="display-1 text-primary">{stats.average.toFixed(1)}</h1>
          <div>
            {[1, 2, 3, 4, 5].map(star => (
              <FaStar key={star} color={star <= Math.round(stats.average) ? '#ffc107' : '#e4e5e9'} size={30} className="me-1" />
            ))}
          </div>
          <p className="mt-2">{stats.total} reviews</p>
        </Col>
        <Col md={8}>
          {[5, 4, 3, 2, 1].map(star => (
            <div key={star} className="d-flex align-items-center mb-2">
              <span className="me-2">{star} ★</span>
              <div className="flex-grow-1 bg-light rounded">
                <div 
                  className="bg-warning rounded" 
                  style={{ width: `${((stats.distribution?.[star] || 0) / (stats.total || 1)) * 100}%`, height: '20px' }}
                />
              </div>
              <span className="ms-2">{stats.distribution?.[star] || 0}</span>
            </div>
          ))}
        </Col>
      </Row>

      {user && (
        <Card className="mb-4 shadow-sm">
          <Card.Body>
            <h4>Write a Review</h4>
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Rating</Form.Label>
                <div className="d-flex">
                  {[1, 2, 3, 4, 5].map(star => (
                    <FaStar
                      key={star}
                      size={30}
                      className="me-2"
                      style={{ cursor: 'pointer' }}
                      color={(hoverRating || rating) >= star ? '#ffc107' : '#e4e5e9'}
                      onClick={() => handleRatingClick(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    />
                  ))}
                </div>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Your Experience</Form.Label>
                <Form.Control as="textarea" rows={3} value={comment} onChange={e => setComment(e.target.value)} required />
              </Form.Group>
              <Button type="submit" variant="primary">Submit Review</Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      <Row>
        {reviews.map(review => (
          <Col md={6} key={review._id} className="mb-3">
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <div className="d-flex justify-content-between mb-2">
                  <div className="d-flex align-items-center">
                    <FaUser className="me-2 text-primary" />
                    <strong>{review.customerId?.name}</strong>
                  </div>
                  <div>
                    {[1, 2, 3, 4, 5].map(star => (
                      <FaStar key={star} color={star <= review.rating ? '#ffc107' : '#e4e5e9'} />
                    ))}
                  </div>
                </div>
                <p>{review.comment}</p>
                <small className="text-muted">{new Date(review.createdAt).toLocaleDateString()}</small>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default ReviewsPage;
