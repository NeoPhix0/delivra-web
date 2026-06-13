import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaCheck, FaUpload, FaMapMarkerAlt, FaPhoneAlt,
  FaWeightHanging, FaImage, FaStar, FaBox, FaClipboardList, FaUserCheck
} from 'react-icons/fa';
import { showSuccess, showError } from '../../components/common/ToastNotifications';
import { deliveryService, categoryService } from '../../services/api';
import ClientLayout from '../../components/layout/ClientLayout';
import GlobalBackButton from '../../components/common/GlobalBackButton';
import AddressAutocomplete from '../../components/common/AddressAutocomplete';

const CreateDelivery = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    category: '',
    pickupAddress: '',
    pickupPhone: '',
    deliveryAddress: '',
    deliveryPhone: '',
    description: '',
    weight: '',
    image: null,
    pickupLat: null,
    pickupLng: null,
    deliveryLat: null,
    deliveryLng: null,
  });
  const [imagePreview, setImagePreview] = useState(null);

  // ========== نظام التسعير الجديد (مثل inDrive) - أضيف فقط ==========
  const [minPrice, setMinPrice] = useState(50);
  const [suggestedPrice, setSuggestedPrice] = useState(80);

  // تكلفة إضافية حسب الفئة
  const categoryBonus = {
    food: 10,
    electronics: 20,
    documents: 5,
    clothing: 10,
    grocery: 15,
    other: 8
  };

  // حساب الحد الأدنى للسعر
  const calculateMinPrice = () => {
    let min = 50;
    let suggested = 80;
    
    // إضافة تكلفة حسب الوزن
    if (formData.weight && formData.weight > 0) {
      const weight = parseFloat(formData.weight);
      min += weight * 3;
      suggested += weight * 8;
    }
    
    // إضافة تكلفة حسب الفئة
    const bonus = categoryBonus[formData.category] || 5;
    min += bonus;
    suggested += bonus * 1.5;
    
    // محاكاة حساب المسافة
    if (formData.deliveryAddress && formData.pickupAddress) {
      const estimatedDistance = 3.5;
      min += estimatedDistance * 5;
      suggested += estimatedDistance * 12;
    }
    
    setMinPrice(Math.round(min));
    setSuggestedPrice(Math.round(suggested));
  };

  // تحديث السعر عند تغيير البيانات
  useEffect(() => {
    if (formData.category && formData.pickupAddress && formData.deliveryAddress) {
      calculateMinPrice();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.category, formData.weight, formData.pickupAddress, formData.deliveryAddress]);
  // =================================================================

  // الفئات مع الصور والألوان - تصميم دائري عصري
  const categories = [
    { 
      id: 'food', 
      name: 'Food', 
      image: 'https://i.pinimg.com/736x/98/5f/bd/985fbd5ccb14790529a05f41b052cf4d.jpg',
      color: '#FF6B35', 
      glowColor: 'rgba(255,107,53,0.5)',
      bgColor: 'rgba(255,107,53,0.12)',
      count: 342
    },
    { 
      id: 'grocery', 
      name: 'Grocery', 
      image: 'https://i.pinimg.com/736x/9e/bf/44/9ebf448ab105147e0f12ee824d45b1a4.jpg',
      color: '#4CAF50', 
      glowColor: 'rgba(76,175,80,0.5)',
      bgColor: 'rgba(76,175,80,0.12)',
      count: 267
    },
    { 
      id: 'documents', 
      name: 'Documents', 
      image: 'https://i.pinimg.com/736x/3a/44/8b/3a448b36f1117dfdef614bd11eed4409.jpg',
      color: '#2196F3', 
      glowColor: 'rgba(33,150,243,0.5)',
      bgColor: 'rgba(33,150,243,0.12)',
      count: 134
    },
    { 
      id: 'clothing', 
      name: 'Clothes', 
      image: 'https://i.pinimg.com/1200x/53/55/cf/5355cf7fa5d2746744e5e7a05c217b84.jpg',
      color: '#E91E63', 
      glowColor: 'rgba(233,30,99,0.5)',
      bgColor: 'rgba(233,30,99,0.12)',
      count: 189
    },
    { 
      id: 'electronics', 
      name: 'Electronics', 
      image: 'https://i.pinimg.com/736x/2a/f9/0b/2af90bbded939670905d9dcb707f499d.jpg',
      color: '#00BCD4', 
      glowColor: 'rgba(0,188,212,0.5)',
      bgColor: 'rgba(0,188,212,0.12)',
      count: 156
    },
    { 
      id: 'other', 
      name: 'Others', 
      image: 'https://i.pinimg.com/736x/7f/44/9a/7f449aca8f4ac3be82875710c4f24c15.jpg',
      color: '#795548', 
      glowColor: 'rgba(121,85,72,0.5)',
      bgColor: 'rgba(121,85,72,0.12)',
      count: 98
    }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const nextStep = () => {
    if (step === 1 && !formData.category) {
      showError('Please select a category');
      return;
    }
    if (step === 2 && (!formData.pickupAddress || !formData.deliveryAddress)) {
      showError('Please fill pickup and delivery addresses');
      return;
    }
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const prevStep = () => {
    setStep(step - 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let imageUrl = null;

      // Upload image if provided
      if (formData.image) {
        try {
          const uploadResponse = await deliveryService.uploadDeliveryImage(formData.image);
          imageUrl = uploadResponse.imageUrl;
          showSuccess('Image uploaded successfully!');
        } catch (uploadError) {
          console.error('Image upload error:', uploadError);
          showError('Failed to upload image. Continuing without image...');
        }
      }

      // Get category ID from category name
      const categories = await categoryService.getAllCategories();
      console.log('Categories RAW:', JSON.stringify(categories, null, 2));
      const categoriesList = categories.categories || (Array.isArray(categories) ? categories : []) || [];
      const selectedCategory = categoriesList.find(cat => 
        (cat.name || '').toLowerCase() === (formData.category || '').toLowerCase()
      );
      
      if (!selectedCategory) {
        showError('Please select a valid category');
        return;
      }

      const deliveryData = {
        categoryId: Number(selectedCategory.id),
        pickup_address: formData.pickupAddress,
        pickup_contact_name: 'Customer',
        pickup_contact_phone: formData.pickupPhone || '+213555000000',
        delivery_address: formData.deliveryAddress,
        delivery_contact_name: 'Recipient',
        delivery_contact_phone: formData.deliveryPhone || '+213555111111',
        description: formData.description,
        weight: parseFloat(formData.weight) || 1.0,
        total_price: suggestedPrice,
        priority: 'standard',
        package_type: 'other'
      };

      if (imageUrl) {
        deliveryData.image_url = imageUrl;
      }

      const response = await deliveryService.createDelivery(deliveryData);
      
      showSuccess('Delivery request created! Finding drivers...');
      
      localStorage.setItem('currentDeliveryId', response.delivery.id);
      
      setTimeout(() => navigate(`/client/tracking/${response.delivery.id}`), 1500);
      
    } catch (error) {
      console.error('Create delivery error:', error);
      showError(error.response?.data?.message || 'Failed to create delivery request. Please try again.');
    }
  };

  const stepVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, x: -50, transition: { duration: 0.3 } }
  };

  const stepIcons = {
    1: <FaBox size={18} />,
    2: <FaClipboardList size={18} />,
    3: <FaUserCheck size={18} />
  };

  return (
    <ClientLayout>
    <div style={styles.container}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        style={styles.header}
      >
        <GlobalBackButton />
        <h1 style={styles.title}>Create Delivery</h1>
        <div style={styles.placeholder}></div>
      </motion.div>

      {/* Progress Steps */}
      <div style={styles.progressContainer}>
        <div style={styles.stepsWrapper}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={styles.stepWrapper}>
              <motion.div 
                style={{
                  ...styles.stepCircle,
                  background: step >= s ? 'linear-gradient(135deg, #FF6B35, #E85D2E)' : '#F0F0F0',
                  color: step >= s ? 'white' : '#999',
                  boxShadow: step >= s ? '0 4px 15px rgba(255,107,53,0.3)' : 'none'
                }}
                animate={step === s ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5 }}
              >
                {step > s ? <FaCheck size={16} /> : stepIcons[s]}
              </motion.div>
              <div style={{
                ...styles.stepLabel,
                color: step >= s ? '#FF6B35' : '#999',
                fontWeight: step >= s ? '600' : '400'
              }}>
                {s === 1 ? 'Category' : s === 2 ? 'Details' : 'Confirm'}
              </div>
            </div>
          ))}
          <div style={styles.progressLine}>
            <motion.div 
              style={{
                ...styles.progressFill,
                width: `${((step - 1) / 2) * 100}%`
              }}
              initial={{ width: 0 }}
              animate={{ width: `${((step - 1) / 2) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            variants={stepVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={styles.stepContent}
          >
            <div style={styles.stepHeader}>
              <h2 style={styles.stepTitle}>Select Category</h2>
              <p style={styles.stepSubtitle}>Choose what type of item you want to deliver</p>
            </div>
            
            <div style={styles.categoriesOuterWrapper}>
              <div style={styles.categoriesGrid}>
                {categories.map(cat => (
                  <motion.div
                    key={cat.id}
                    whileHover={{ y: -10, scale: 1.08 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setFormData({...formData, category: cat.id})}
                    style={styles.categoryCard}
                  >
                    <motion.div 
                      style={{
                        ...styles.categoryImageWrapper,
                        background: formData.category === cat.id ? `linear-gradient(135deg, ${cat.color}20, ${cat.color}05)` : '#F9F9F9',
                        borderColor: formData.category === cat.id ? cat.color : '#E5E5E5',
                        borderWidth: formData.category === cat.id ? '3px' : '2px',
                        boxShadow: formData.category === cat.id ? `0 0 25px ${cat.glowColor}` : 'none'
                      }}
                      animate={{
                        scale: formData.category === cat.id ? [1, 1.02, 1] : 1
                      }}
                      transition={{ duration: 0.5 }}
                    >
                      <img 
                        src={cat.image} 
                        alt={cat.name}
                        style={styles.categoryImage}
                        loading="lazy"
                      />
                      {formData.category === cat.id && (
                        <motion.div 
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 500 }}
                          style={styles.checkBadge}
                        >
                          <FaCheck size={14} color="white" />
                        </motion.div>
                      )}
                    </motion.div>
                    <div style={{...styles.categoryName, color: formData.category === cat.id ? cat.color : '#1A1A2E'}}>
                      {cat.name}
                    </div>
                    <div style={styles.categoryCount}>
                      <FaStar size={11} color="#FFB800" style={{ marginRight: 5 }} />
                      {cat.count}+ orders
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={nextStep}
              disabled={!formData.category}
              style={{...styles.nextBtn, ...(!formData.category ? styles.nextBtnDisabled : {})}}
            >
              Continue →
            </motion.button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            variants={stepVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={styles.stepContent}
          >
            <div style={styles.stepHeader}>
              <h2 style={styles.stepTitle}>Pickup Details</h2>
              <p style={styles.stepSubtitle}>Enter the pickup and delivery information</p>
            </div>
            
            <div style={styles.formCard}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <FaMapMarkerAlt size={14} color="#FF6B35" /> Pickup Address
                </label>
                <AddressAutocomplete
                  name="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={(value) => setFormData(prev => ({ ...prev, pickupAddress: value }))}
                  onSelect={({ address, lat, lng }) => setFormData(prev => ({
                    ...prev,
                    pickupAddress: address,
                    pickupLat: lat,
                    pickupLng: lng,
                  }))}
                  placeholder="Search pickup address..."
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <FaPhoneAlt size={14} color="#FF6B35" /> Pickup Contact
                </label>
                <input
                  type="tel"
                  name="pickupPhone"
                  placeholder="Phone number"
                  style={styles.input}
                  value={formData.pickupPhone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={styles.formCard}>
              <h3 style={styles.formCardTitle}>Delivery Details</h3>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <FaMapMarkerAlt size={14} color="#4CAF50" /> Delivery Address
                </label>
                <AddressAutocomplete
                  name="deliveryAddress"
                  value={formData.deliveryAddress}
                  onChange={(value) => setFormData(prev => ({ ...prev, deliveryAddress: value }))}
                  onSelect={({ address, lat, lng }) => setFormData(prev => ({
                    ...prev,
                    deliveryAddress: address,
                    deliveryLat: lat,
                    deliveryLng: lng,
                  }))}
                  placeholder="Search delivery address..."
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <FaPhoneAlt size={14} color="#4CAF50" /> Delivery Contact
                </label>
                <input
                  type="tel"
                  name="deliveryPhone"
                  placeholder="Phone number"
                  style={styles.input}
                  value={formData.deliveryPhone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={styles.buttonGroup}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={prevStep}
                style={styles.backStepBtn}
              >
                ← Back
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={nextStep}
                disabled={!formData.pickupAddress || !formData.deliveryAddress}
                style={{...styles.nextBtn, ...((!formData.pickupAddress || !formData.deliveryAddress) ? styles.nextBtnDisabled : {})}}
              >
                Continue →
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            variants={stepVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={styles.stepContent}
          >
            <div style={styles.stepHeader}>
              <h2 style={styles.stepTitle}>Additional Information</h2>
              <p style={styles.stepSubtitle}>Add extra details about your package</p>
            </div>

            <div style={styles.formCard}>
              <div style={styles.formGroup}>
                <label style={styles.label}>📝 Description</label>
                <textarea
                  name="description"
                  rows="3"
                  placeholder="Describe your package..."
                  style={styles.textarea}
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div style={styles.row}>
                <div style={{...styles.formGroup, flex: 1 }}>
                  <label style={styles.label}>
                    <FaWeightHanging size={14} color="#FF6B35" /> Weight (kg)
                  </label>
                  <input
                    type="number"
                    name="weight"
                    placeholder="0.5"
                    style={styles.input}
                    value={formData.weight}
                    onChange={handleChange}
                  />
                </div>
                <div style={{...styles.formGroup, flex: 2 }}>
                  <label style={styles.label}>
                    <FaImage size={14} color="#FF6B35" /> Upload Image
                  </label>
                  <div style={styles.fileUpload}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" style={styles.uploadLabel}>
                      <FaUpload size={14} /> {formData.image ? 'Change photo' : '+ Add photo'}
                    </label>
                  </div>
                </div>
              </div>

              {imagePreview && (
                <div style={styles.imagePreview}>
                  <img src={imagePreview} alt="Preview" style={styles.previewImage} />
                  <button
                    onClick={() => {
                      setFormData({...formData, image: null});
                      setImagePreview(null);
                    }}
                    style={styles.removeImageBtn}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            <div style={styles.pricingCard}>
              <h3 style={styles.pricingTitle}>💰 Price Information</h3>
              <div style={styles.priceInfo}>
                <div style={styles.priceRow}>
                  <span>📊 Base Price</span>
                  <span>50 DA</span>
                </div>
                <div style={styles.priceRow}>
                  <span>📦 Weight (+{formData.weight || 0} kg)</span>
                  <span>+{Math.round((formData.weight || 0) * 3)} DA</span>
                </div>
                <div style={styles.priceRow}>
                  <span>📍 Distance (est. 3.5 km)</span>
                  <span>+18 DA</span>
                </div>
                <div style={styles.priceRow}>
                  <span>🏷️ Category ({formData.category || '—'})</span>
                  <span>+{categoryBonus[formData.category] || 5} DA</span>
                </div>
                <div style={styles.priceRowTotal}>
                  <span>💰 Minimum Price</span>
                  <span style={styles.totalPrice}>{minPrice} DA</span>
                </div>
              </div>
              <p style={styles.pricingNote}>
                💡 This is the minimum price. Drivers will make their offers below 👇
              </p>
            </div>

            <div style={styles.buttonGroup}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={prevStep}
                style={styles.backStepBtn}
              >
                ← Back
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                style={styles.submitBtn}
              >
                Find Drivers →
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </ClientLayout>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)',
    padding: '20px',
    paddingBottom: '90px'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px'
  },
  backBtn: {
    background: 'white',
    border: 'none',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    color: '#FF6B35'
  },
  title: {
    fontSize: '22px',
    color: '#1A1A2E',
    margin: 0,
    fontWeight: '600'
  },
  placeholder: {
    width: '40px'
  },
  progressContainer: {
    marginBottom: '32px',
    padding: '0 10px'
  },
  stepsWrapper: {
    display: 'flex',
    justifyContent: 'space-between',
    position: 'relative',
    alignItems: 'center'
  },
  stepWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    zIndex: 2,
    flex: 1
  },
  stepCircle: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
    marginBottom: '10px'
  },
  stepLabel: {
    fontSize: '12px',
    transition: 'all 0.3s ease'
  },
  progressLine: {
    position: 'absolute',
    top: '24px',
    left: '10%',
    right: '10%',
    height: '3px',
    background: '#F0F0F0',
    zIndex: 1,
    borderRadius: '3px'
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #FF6B35, #E85D2E)',
    borderRadius: '3px',
    transition: 'width 0.3s ease'
  },
  stepContent: {
    background: 'white',
    borderRadius: '28px',
    padding: '28px',
    boxShadow: '0 8px 25px rgba(0,0,0,0.08)'
  },
  stepHeader: {
    marginBottom: '28px'
  },
  stepTitle: {
    fontSize: '22px',
    color: '#1A1A2E',
    marginBottom: '8px',
    fontWeight: '700'
  },
  stepSubtitle: {
    color: '#888',
    fontSize: '14px'
  },
  categoriesOuterWrapper: {
    background: 'linear-gradient(135deg, #FFF8F5, #FFF0EA)',
    borderRadius: '32px',
    padding: '24px',
    marginBottom: '28px',
    border: '1px solid rgba(255,107,53,0.15)'
  },
  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '24px',
    marginBottom: '0'
  },
  categoryCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  categoryImageWrapper: {
    position: 'relative',
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '14px',
    borderStyle: 'solid',
    transition: 'all 0.3s ease',
    overflow: 'hidden'
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  checkBadge: {
    position: 'absolute',
    bottom: '-5px',
    right: '-5px',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: '#4CAF50',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.15)'
  },
  categoryName: {
    fontSize: '15px',
    fontWeight: '600',
    marginBottom: '6px',
    transition: 'color 0.3s'
  },
  categoryCount: {
    fontSize: '11px',
    color: '#999',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  formCard: {
    background: '#F9F9F9',
    borderRadius: '20px',
    padding: '20px',
    marginBottom: '20px',
    border: '1px solid #F0F0F0'
  },
  formCardTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: '16px',
    paddingBottom: '8px',
    borderBottom: '2px solid #FF6B35',
    display: 'inline-block'
  },
  formGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'flex',
    marginBottom: '8px',
    fontWeight: '600',
    color: '#333',
    fontSize: '14px',
    alignItems: 'center',
    gap: '6px'
  },
  input: {
    width: '100%',
    padding: '14px',
    border: '1px solid #E5E5E5',
    borderRadius: '14px',
    fontSize: '14px',
    background: 'white',
    outline: 'none',
    transition: 'all 0.3s'
  },
  textarea: {
    width: '100%',
    padding: '14px',
    border: '1px solid #E5E5E5',
    borderRadius: '14px',
    fontSize: '14px',
    background: 'white',
    fontFamily: 'inherit',
    resize: 'vertical',
    outline: 'none',
    transition: 'all 0.3s'
  },
  row: {
    display: 'flex',
    gap: '16px'
  },
  fileUpload: {
    width: '100%'
  },
  uploadLabel: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '14px',
    border: '1px dashed #FF6B35',
    borderRadius: '14px',
    background: 'white',
    cursor: 'pointer',
    color: '#FF6B35',
    fontWeight: '500',
    fontSize: '14px',
    transition: 'all 0.3s'
  },
  imagePreview: {
    position: 'relative',
    marginTop: '16px',
    display: 'inline-block'
  },
  previewImage: {
    maxWidth: '100%',
    maxHeight: '150px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
  },
  removeImageBtn: {
    position: 'absolute',
    top: '-8px',
    right: '-8px',
    background: '#FF4444',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '24px',
    height: '24px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px'
  },
  pricingCard: {
    background: 'linear-gradient(135deg, #FFF8F5, #FFF0EA)',
    borderRadius: '20px',
    padding: '20px',
    marginBottom: '24px',
    border: '1px solid rgba(255,107,53,0.2)'
  },
  pricingTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: '16px'
  },
  priceInfo: {
    marginBottom: '8px'
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
    fontSize: '13px',
    color: '#666',
    borderBottom: '1px dashed #FFE0D0'
  },
  priceRowTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0 0',
    marginTop: '8px',
    fontSize: '16px',
    fontWeight: '700',
    color: '#FF6B35',
    borderTop: '1px solid #FFE0D0'
  },
  totalPrice: {
    fontSize: '20px'
  },
  pricingNote: {
    fontSize: '11px',
    color: '#999',
    textAlign: 'center',
    marginTop: '12px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '16px',
    marginTop: '24px'
  },
  backStepBtn: {
    flex: 1,
    padding: '14px',
    background: 'white',
    border: '2px solid #FF6B35',
    borderRadius: '40px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    color: '#FF6B35',
    transition: 'all 0.3s'
  },
  nextBtn: {
    flex: 1,
    padding: '14px',
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    border: 'none',
    borderRadius: '40px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    color: 'white',
    transition: 'all 0.3s'
  },
  nextBtnDisabled: {
    background: '#E5E5E5',
    cursor: 'not-allowed'
  },
  submitBtn: {
    flex: 1,
    padding: '14px',
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    border: 'none',
    borderRadius: '40px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    color: 'white',
    transition: 'all 0.3s'
  },
};

export default CreateDelivery;