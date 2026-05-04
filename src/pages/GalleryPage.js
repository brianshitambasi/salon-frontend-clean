import { useEffect, useState } from 'react';
import { galleryAPI } from '../services/api';
import { Container, Row, Col, Card, Spinner, Modal, Image, Button, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { FaHeart, FaRegHeart, FaTrash, FaEdit, FaComment, FaPlus, FaUpload, FaImage } from 'react-icons/fa';
import toast from 'react-hot-toast';
import axios from 'axios';

const GalleryPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [formData, setFormData] = useState({ title: '', imageUrl: '', description: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const { user, isAdmin } = useAuth();

  const API_URL = process.env.REACT_APP_API_URL || 'https://salon-1-1.onrender.com/api';

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await galleryAPI.getAll();
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check file type
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    
    if (!isImage && !isVideo) {
      toast.error('Please upload an image or video file');
      return;
    }
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large. Max 10MB');
      return;
    }
    
    setSelectedFile(file);
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const uploadFile = async () => {
    if (!selectedFile) return null;
    
    const formData = new FormData();
    const isImage = selectedFile.type.startsWith('image/');
    formData.append(isImage ? 'image' : 'video', selectedFile);
    
    setUploading(true);
    try {
      const endpoint = isImage ? '/upload/image' : '/upload/video';
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}${endpoint}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      
      const url = isImage ? res.data.imageUrl : res.data.videoUrl;
      toast.success('File uploaded successfully!');
      return url;
    } catch (err) {
      toast.error('Upload failed: ' + (err.response?.data?.message || err.message));
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    
    let imageUrl = formData.imageUrl;
    
    // Upload file if selected
    if (selectedFile) {
      const uploadedUrl = await uploadFile();
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      } else {
        return;
      }
    }
    
    if (!imageUrl) {
      toast.error('Please select an image or provide an image URL');
      return;
    }
    
    try {
      if (editingPost) {
        await galleryAPI.update(editingPost._id, { ...formData, imageUrl });
        toast.success('Post updated!');
      } else {
        await galleryAPI.create({ ...formData, imageUrl });
        toast.success('Post created!');
      }
      setShowPostModal(false);
      setEditingPost(null);
      setFormData({ title: '', imageUrl: '', description: '' });
      setSelectedFile(null);
      setPreviewUrl(null);
      fetchPosts();
    } catch (err) {
      toast.error('Failed to save post');
    }
  };

  const handleLike = async (id) => {
    if (!user) {
      toast.error('Please login to like posts');
      return;
    }
    try {
      await galleryAPI.like(id);
      fetchPosts();
    } catch (err) {
      toast.error('Failed to like post');
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) {
      toast.error('Please enter a comment');
      return;
    }
    try {
      await galleryAPI.addComment(selectedPost._id, { text: commentText });
      toast.success('Comment added!');
      setCommentText('');
      setShowCommentModal(false);
      fetchPosts();
    } catch (err) {
      toast.error('Failed to add comment');
    }
  };

  const deletePost = async (id) => {
    if (window.confirm('Delete this post?')) {
      try {
        await galleryAPI.delete(id);
        toast.success('Post deleted');
        fetchPosts();
      } catch (err) {
        toast.error('Failed to delete post');
      }
    }
  };

  const deleteComment = async (postId, commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await galleryAPI.deleteComment(postId, commentId);
        toast.success('Comment deleted');
        fetchPosts();
      } catch (err) {
        toast.error('Failed to delete comment');
      }
    }
  };

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Our Gallery</h2>
        {isAdmin && (
          <Button variant="primary" onClick={() => setShowPostModal(true)}>
            <FaPlus className="me-2" /> Add New Post
          </Button>
        )}
      </div>

      <Row>
        {posts.map(post => (
          <Col md={4} key={post._id} className="mb-4">
            <Card className="h-100 shadow-sm">
              {post.imageUrl && (
                post.imageUrl.match(/\.(mp4|mov|avi|webm)$/i) ? (
                  <video 
                    src={post.imageUrl} 
                    style={{ height: '250px', width: '100%', objectFit: 'cover', cursor: 'pointer' }}
                    onClick={() => setSelectedImage(post.imageUrl)}
                    controls
                  />
                ) : (
                  <Card.Img 
                    variant="top" 
                    src={post.imageUrl} 
                    style={{ height: '250px', objectFit: 'cover', cursor: 'pointer' }}
                    onClick={() => setSelectedImage(post.imageUrl)}
                  />
                )
              )}
              <Card.Body>
                <Card.Title>{post.title}</Card.Title>
                <Card.Text>{post.description}</Card.Text>
                
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <button className="btn btn-link text-danger p-0" onClick={() => handleLike(post._id)}>
                    {post.likes?.includes(user?._id) ? <FaHeart /> : <FaRegHeart />}
                    <span className="ms-1">{post.likes?.length || 0} likes</span>
                  </button>
                  <button className="btn btn-link text-primary p-0" onClick={() => {
                    setSelectedPost(post);
                    setShowCommentModal(true);
                  }}>
                    <FaComment /> <span className="ms-1">{post.comments?.length || 0} comments</span>
                  </button>
                </div>
                
                {isAdmin && (
                  <div className="d-flex justify-content-end gap-2 mt-2">
                    <Button size="sm" variant="warning" onClick={() => {
                      setEditingPost(post);
                      setFormData({ title: post.title, imageUrl: post.imageUrl, description: post.description });
                      setPreviewUrl(post.imageUrl);
                      setSelectedFile(null);
                      setShowPostModal(true);
                    }}>
                      <FaEdit /> Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => deletePost(post._id)}>
                      <FaTrash /> Delete
                    </Button>
                  </div>
                )}
                
                {post.comments?.slice(0, 3).map(comment => (
                  <div key={comment._id} className="mt-2 p-2 bg-light rounded small">
                    <div className="d-flex justify-content-between">
                      <strong>{comment.userId?.name || 'User'}:</strong>
                      {(isAdmin || comment.userId?._id === user?._id) && (
                        <Button size="sm" variant="link" className="text-danger p-0" onClick={() => deleteComment(post._id, comment._id)}>
                          <FaTrash size={10} />
                        </Button>
                      )}
                    </div>
                    <p className="mb-0">{comment.text}</p>
                    <small className="text-muted">{new Date(comment.createdAt).toLocaleDateString()}</small>
                  </div>
                ))}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Image/Video Modal */}
      <Modal show={selectedImage} onHide={() => setSelectedImage(null)} centered size="lg">
        <Modal.Body className="p-0">
          {selectedImage?.match(/\.(mp4|mov|avi|webm)$/i) ? (
            <video src={selectedImage} controls style={{ width: '100%' }} autoPlay />
          ) : (
            <Image src={selectedImage} fluid />
          )}
        </Modal.Body>
      </Modal>

      {/* Add/Edit Post Modal */}
      <Modal show={showPostModal} onHide={() => { setShowPostModal(false); setEditingPost(null); setFormData({}); setSelectedFile(null); setPreviewUrl(null); }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingPost ? 'Edit Post' : 'Add New Post'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmitPost}>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control 
                value={formData.title} 
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Upload Image or Video</Form.Label>
              <div className="border rounded p-3 text-center">
                <Form.Control 
                  type="file" 
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  disabled={uploading}
                  className="mb-2"
                />
                {uploading && <Spinner animation="border" size="sm" className="ms-2" />}
                {(previewUrl || formData.imageUrl) && (
                  <div className="mt-2">
                    {previewUrl ? (
                      previewUrl.match(/\.(mp4|mov|avi|webm)$/i) || formData.imageUrl?.match(/\.(mp4|mov|avi|webm)$/i) ? (
                        <video src={previewUrl || formData.imageUrl} style={{ maxHeight: '150px' }} controls />
                      ) : (
                        <img src={previewUrl || formData.imageUrl} alt="Preview" style={{ maxHeight: '150px' }} />
                      )
                    ) : null}
                    <Button size="sm" variant="link" onClick={() => { setSelectedFile(null); setPreviewUrl(null); setFormData({...formData, imageUrl: ''}); }}>Remove</Button>
                  </div>
                )}
              </div>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Or Image URL (optional)</Form.Label>
              <Form.Control 
                value={formData.imageUrl} 
                onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                placeholder="https://example.com/image.jpg"
                disabled={!!selectedFile}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                value={formData.description} 
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </Form.Group>
            <Button type="submit" disabled={uploading}>
              {uploading ? 'Uploading...' : (editingPost ? 'Update' : 'Create')}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Comments Modal */}
      <Modal show={showCommentModal} onHide={() => { setShowCommentModal(false); setCommentText(''); }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Comments for {selectedPost?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPost?.comments?.length === 0 && (
            <p className="text-muted">No comments yet. Be the first to comment!</p>
          )}
          {selectedPost?.comments?.map(comment => (
            <div key={comment._id} className="mb-3 p-2 bg-light rounded">
              <div className="d-flex justify-content-between">
                <strong>{comment.userId?.name || 'User'}</strong>
                {(isAdmin || comment.userId?._id === user?._id) && (
                  <Button size="sm" variant="link" className="text-danger p-0" onClick={() => deleteComment(selectedPost._id, comment._id)}>
                    <FaTrash />
                  </Button>
                )}
              </div>
              <p className="mb-0 mt-1">{comment.text}</p>
              <small className="text-muted">{new Date(comment.createdAt).toLocaleDateString()}</small>
            </div>
          ))}
          {user && (
            <div className="mt-3">
              <Form.Group className="mb-3">
                <Form.Label>Add a comment</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={2}
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Write your comment here..."
                />
              </Form.Group>
              <Button variant="primary" onClick={handleAddComment}>
                Post Comment
              </Button>
            </div>
          )}
          {!user && (
            <p className="text-muted mt-3">Please <a href="/login">login</a> to leave a comment.</p>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default GalleryPage;
