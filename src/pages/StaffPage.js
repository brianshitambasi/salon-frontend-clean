import { useEffect, useState } from 'react';
import { staffAPI } from '../services/api';
import { Container, Row, Col, Card, Spinner, Button, Modal, Form } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { FaClock, FaCut, FaEdit, FaTrash, FaPlus, FaUpload } from 'react-icons/fa';
import toast from 'react-hot-toast';
import axios from 'axios';

const StaffPage = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState({
    name: '', role: '', bio: '', imageUrl: '', experience: '',
    workingHours: { start: '09:00', end: '18:00' }
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { isAdmin } = useAuth();

  const API_URL = process.env.REACT_APP_API_URL || 'https://salon-1-1.onrender.com/api';

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await staffAPI.getAll();
      setStaff(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large. Max 5MB');
      return;
    }
    
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const uploadFile = async () => {
    if (!selectedFile) return null;
    
    const formData = new FormData();
    formData.append('image', selectedFile);
    
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/upload/image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      toast.success('Photo uploaded!');
      return res.data.imageUrl;
    } catch (err) {
      toast.error('Upload failed');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let imageUrl = formData.imageUrl;
    
    if (selectedFile) {
      const uploadedUrl = await uploadFile();
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      } else {
        return;
      }
    }
    
    try {
      const staffData = { ...formData, imageUrl };
      if (editingStaff) {
        await staffAPI.update(editingStaff._id, staffData);
        toast.success('Staff updated!');
      } else {
        await staffAPI.create(staffData);
        toast.success('Staff added!');
      }
      setShowModal(false);
      setEditingStaff(null);
      setFormData({ name: '', role: '', bio: '', imageUrl: '', experience: '', workingHours: { start: '09:00', end: '18:00' } });
      setSelectedFile(null);
      setPreviewUrl(null);
      fetchStaff();
    } catch (err) {
      toast.error('Failed to save staff');
    }
  };

  const deleteStaff = async (id) => {
    if (window.confirm('Delete this staff member?')) {
      try {
        await staffAPI.delete(id);
        toast.success('Staff deleted');
        fetchStaff();
      } catch (err) {
        toast.error('Failed to delete staff');
      }
    }
  };

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Our Expert Stylists</h2>
        {isAdmin && (
          <Button variant="primary" onClick={() => setShowModal(true)}>
            <FaPlus className="me-2" /> Add Stylist
          </Button>
        )}
      </div>

      <Row>
        {staff.map(s => (
          <Col md={4} key={s._id} className="mb-4">
            <Card className="h-100 shadow-sm text-center">
              {s.imageUrl && (
                <Card.Img 
                  variant="top" 
                  src={s.imageUrl} 
                  style={{ height: '250px', objectFit: 'cover' }} 
                />
              )}
              <Card.Body>
                <Card.Title>{s.name}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">{s.role}</Card.Subtitle>
                <Card.Text>{s.bio}</Card.Text>
                <div className="text-muted">
                  <FaClock className="me-1" /> {s.workingHours?.start} - {s.workingHours?.end}
                </div>
                {s.experience && (
                  <div className="text-muted mt-1">
                    <FaCut className="me-1" /> {s.experience} years experience
                  </div>
                )}
                {isAdmin && (
                  <div className="mt-3 d-flex justify-content-center gap-2">
                    <Button size="sm" variant="warning" onClick={() => {
                      setEditingStaff(s);
                      setFormData(s);
                      setPreviewUrl(s.imageUrl);
                      setShowModal(true);
                    }}>
                      <FaEdit /> Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => deleteStaff(s._id)}>
                      <FaTrash /> Delete
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Add/Edit Staff Modal */}
      <Modal show={showModal} onHide={() => { setShowModal(false); setEditingStaff(null); setFormData({}); setSelectedFile(null); setPreviewUrl(null); }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingStaff ? 'Edit Stylist' : 'Add New Stylist'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control 
                value={formData.name || ''} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                required 
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Control 
                value={formData.role || ''} 
                onChange={e => setFormData({...formData, role: e.target.value})} 
                required 
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Bio</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                value={formData.bio || ''} 
                onChange={e => setFormData({...formData, bio: e.target.value})} 
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Profile Photo</Form.Label>
              <div className="border rounded p-3 text-center">
                <Form.Control 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={uploading}
                  className="mb-2"
                />
                {(previewUrl || formData.imageUrl) && (
                  <div className="mt-2">
                    <img src={previewUrl || formData.imageUrl} alt="Preview" style={{ maxHeight: '150px' }} />
                    <Button size="sm" variant="link" onClick={() => { setSelectedFile(null); setPreviewUrl(null); setFormData({...formData, imageUrl: ''}); }}>Remove</Button>
                  </div>
                )}
              </div>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Experience (years)</Form.Label>
              <Form.Control 
                type="number" 
                value={formData.experience || ''} 
                onChange={e => setFormData({...formData, experience: e.target.value})} 
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Time</Form.Label>
                  <Form.Control 
                    type="time" 
                    value={formData.workingHours?.start || '09:00'} 
                    onChange={e => setFormData({...formData, workingHours: {...formData.workingHours, start: e.target.value}})} 
                    required 
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Time</Form.Label>
                  <Form.Control 
                    type="time" 
                    value={formData.workingHours?.end || '18:00'} 
                    onChange={e => setFormData({...formData, workingHours: {...formData.workingHours, end: e.target.value}})} 
                    required 
                  />
                </Form.Group>
              </Col>
            </Row>
            <Button type="submit" disabled={uploading}>
              {uploading ? 'Uploading...' : (editingStaff ? 'Update' : 'Create')}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default StaffPage;
