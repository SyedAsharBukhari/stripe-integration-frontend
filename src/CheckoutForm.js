import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import axios from "axios";
import { useState } from "react";

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States'
  });

  const [cardType, setCardType] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const detectCardType = (element) => {
    element.on('change', (event) => {
      if (event.brand) {
        setCardType(event.brand);
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    // Validation
    if (!formData.name || !formData.email || !formData.zipCode) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.post(
        "http://localhost:5000/create-payment-intent",
        { amount: 1000 }
      );

      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            address: {
              line1: formData.address,
              city: formData.city,
              state: formData.state,
              postal_code: formData.zipCode,
              country: 'US'
            }
          }
        },
      });

      if (result.error) {
        setError(result.error.message);
      } else {
        setSuccess(true);
        alert("Payment Successful 🎉");
        elements.getElement(CardElement).clear();
        setFormData({
          name: '', email: '', phone: '', address: '',
          city: '', state: '', zipCode: '', country: 'United States'
        });
      }
    } catch (err) {
      setError(err.message || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '18px',
        color: '#fff',
        fontFamily: '"Courier New", monospace',
        '::placeholder': {
          color: 'rgba(255, 255, 255, 0.6)',
        },
      },
      invalid: {
        color: '#ff6b6b',
      },
    },
    hidePostalCode: true,
  };

  // Card brand logos
  const getCardLogo = () => {
    switch(cardType) {
      case 'visa':
        return '💳 VISA';
      case 'mastercard':
        return '💳 MASTERCARD';
      case 'amex':
        return '💳 AMEX';
      case 'discover':
        return '💳 DISCOVER';
      default:
        return '💳 CARD';
    }
  };

  const getCardColor = () => {
    switch(cardType) {
      case 'visa':
        return 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
      case 'mastercard':
        return 'linear-gradient(135deg, #eb001b 0%, #f79e1b 100%)';
      case 'amex':
        return 'linear-gradient(135deg, #006fcf 0%, #0099cc 100%)';
      case 'discover':
        return 'linear-gradient(135deg, #ff6000 0%, #ff9000 100%)';
      default:
        return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
  };

  return (
    <div style={styles.pageContainer}>
      <div style={styles.container}>
        
        {/* Left Side - User Details Form */}
        <div style={styles.leftSection}>
          <div style={styles.header}>
            <h1 style={styles.mainHeading}>Checkout</h1>
            <p style={styles.subHeading}>Complete your purchase</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Personal Information */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Personal Information</h3>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.row}>
                <div style={{...styles.inputGroup, flex: 1, marginRight: '10px'}}>
                  <label style={styles.label}>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="john@example.com"
                    style={styles.input}
                    required
                  />
                </div>

                <div style={{...styles.inputGroup, flex: 1}}>
                  <label style={styles.label}>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 000-0000"
                    style={styles.input}
                  />
                </div>
              </div>
            </div>

            {/* Billing Address */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Billing Address</h3>
              
              <div style={styles.inputGroup}>
                <label style={styles.label}>Street Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="123 Main Street"
                  style={styles.input}
                />
              </div>

              <div style={styles.row}>
                <div style={{...styles.inputGroup, flex: 1, marginRight: '10px'}}>
                  <label style={styles.label}>City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="New York"
                    style={styles.input}
                  />
                </div>

                <div style={{...styles.inputGroup, flex: 1}}>
                  <label style={styles.label}>State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="NY"
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.row}>
                <div style={{...styles.inputGroup, flex: 1, marginRight: '10px'}}>
                  <label style={styles.label}>ZIP Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    placeholder="10001"
                    style={styles.input}
                    required
                  />
                </div>

                <div style={{...styles.inputGroup, flex: 1}}>
                  <label style={styles.label}>Country</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    style={styles.input}
                    disabled
                  />
                </div>
              </div>
            </div>

            {error && <div style={styles.error}>{error}</div>}
            {success && <div style={styles.success}>✓ Payment Successful!</div>}

            <button 
              type="submit" 
              disabled={!stripe || loading}
              style={{
                ...styles.submitButton,
                opacity: (!stripe || loading) ? 0.6 : 1,
                cursor: (!stripe || loading) ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? (
                <span>Processing... ⏳</span>
              ) : (
                <span>Pay $10.00 →</span>
              )}
            </button>
          </form>
        </div>

        {/* Right Side - Card Preview & Payment */}
        <div style={styles.rightSection}>
          <div style={styles.cardContainer}>
            
            {/* Virtual Card Display */}
            <div style={{
              ...styles.virtualCard,
              background: getCardColor()
            }}>
              <div style={styles.cardHeader}>
                <div style={styles.cardChip}>
                  <div style={styles.chipLine}></div>
                  <div style={styles.chipLine}></div>
                </div>
                <div style={styles.cardBrand}>{getCardLogo()}</div>
              </div>

              <div style={styles.cardNumber}>
                <span>•••• •••• •••• ••••</span>
              </div>

              <div style={styles.cardFooter}>
                <div>
                  <div style={styles.cardLabel}>Card Holder</div>
                  <div style={styles.cardValue}>
                    {formData.name || 'YOUR NAME'}
                  </div>
                </div>
                <div>
                  <div style={styles.cardLabel}>Expires</div>
                  <div style={styles.cardValue}>MM/YY</div>
                </div>
              </div>
            </div>

            {/* Payment Details Section */}
            <div style={styles.paymentSection}>
              <h3 style={styles.paymentTitle}>Payment Details</h3>
              
              <div style={styles.cardInputWrapper}>
                <label style={styles.label}>Card Information</label>
                <div 
                  style={styles.cardElementBox}
                  ref={(el) => {
                    if (el && elements) {
                      const cardElement = elements.getElement(CardElement);
                      if (cardElement && !cardElement._events?.change?.length) {
                        detectCardType(cardElement);
                      }
                    }
                  }}
                >
                  <CardElement options={cardElementOptions} />
                </div>
              </div>

              {/* Order Summary */}
              <div style={styles.orderSummary}>
                <h4 style={styles.summaryTitle}>Order Summary</h4>
                <div style={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>$10.00</span>
                </div>
                <div style={styles.summaryRow}>
                  <span>Tax</span>
                  <span>$0.00</span>
                </div>
                <div style={{...styles.summaryRow, ...styles.totalRow}}>
                  <span>Total</span>
                  <span>$10.00</span>
                </div>
              </div>

              {/* Security Badges */}
              <div style={styles.securityBadges}>
                <div style={styles.badge}>🔒 Secure Payment</div>
                <div style={styles.badge}>✓ SSL Encrypted</div>
              </div>

              {/* Accepted Cards */}
              <div style={styles.acceptedCards}>
                <p style={styles.acceptedTitle}>We Accept:</p>
                <div style={styles.cardLogos}>
                  <span style={styles.cardLogo}>💳 VISA</span>
                  <span style={styles.cardLogo}>💳 MC</span>
                  <span style={styles.cardLogo}>💳 AMEX</span>
                  <span style={styles.cardLogo}>💳 DISC</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Test Card Info - Bottom */}
      <div style={styles.testInfo}>
        <p style={styles.testTitle}>🧪 Test Mode - Use Test Card</p>
        <p style={styles.testDetail}>Card: 4242 4242 4242 4242 | Exp: 12/34 | CVC: 123 | ZIP: 12345</p>
      </div>
    </div>
  );
}

const styles = {
  pageContainer: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    padding: '40px 20px',
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'flex',
    gap: '30px',
    flexWrap: 'wrap',
  },
  leftSection: {
    flex: '1 1 600px',
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '40px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
  },
  rightSection: {
    flex: '1 1 400px',
    minWidth: '400px',
  },
  header: {
    marginBottom: '35px',
  },
  mainHeading: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: '0 0 8px 0',
  },
  subHeading: {
    fontSize: '16px',
    color: '#666',
    margin: 0,
  },
  section: {
    marginBottom: '30px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '20px',
    paddingBottom: '10px',
    borderBottom: '2px solid #f0f0f0',
  },
  inputGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    color: '#444',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '15px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    boxSizing: 'border-box',
    transition: 'all 0.3s',
    outline: 'none',
    fontFamily: 'inherit',
  },
  row: {
    display: 'flex',
    gap: '0',
  },
  cardContainer: {
    position: 'sticky',
    top: '40px',
  },
  virtualCard: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '20px',
    padding: '30px',
    color: 'white',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    marginBottom: '25px',
    minHeight: '220px',
    position: 'relative',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '40px',
  },
  cardChip: {
    width: '50px',
    height: '40px',
    background: 'linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%)',
    borderRadius: '8px',
    padding: '8px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-around',
  },
  chipLine: {
    height: '2px',
    background: '#999',
    borderRadius: '2px',
  },
  cardBrand: {
    fontSize: '18px',
    fontWeight: 'bold',
    letterSpacing: '2px',
  },
  cardNumber: {
    fontSize: '24px',
    letterSpacing: '4px',
    marginBottom: '30px',
    fontFamily: '"Courier New", monospace',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: '10px',
    textTransform: 'uppercase',
    opacity: 0.7,
    marginBottom: '5px',
  },
  cardValue: {
    fontSize: '16px',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  paymentSection: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
  },
  paymentTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '20px',
  },
  cardInputWrapper: {
    marginBottom: '25px',
  },
  cardElementBox: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '16px',
    borderRadius: '8px',
    border: 'none',
  },
  orderSummary: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '20px',
  },
  summaryTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '15px',
    color: '#333',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
    fontSize: '15px',
    color: '#666',
  },
  totalRow: {
    borderTop: '2px solid #ddd',
    marginTop: '10px',
    paddingTop: '15px',
    fontSize: '18px',
    fontWeight: '700',
    color: '#333',
  },
  securityBadges: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  badge: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#e8f5e9',
    color: '#2e7d32',
    textAlign: 'center',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
  },
  acceptedCards: {
    textAlign: 'center',
  },
  acceptedTitle: {
    fontSize: '13px',
    color: '#666',
    marginBottom: '10px',
  },
  cardLogos: {
    display: 'flex',
    justifyContent: 'center',
    gap: '15px',
  },
  cardLogo: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#999',
  },
  submitButton: {
    width: '100%',
    padding: '18px',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '18px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
    marginTop: '10px',
  },
  error: {
    backgroundColor: '#ffebee',
    color: '#c62828',
    padding: '15px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px',
    fontWeight: '500',
  },
  success: {
    backgroundColor: '#e8f5e9',
    color: '#2e7d32',
    padding: '15px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px',
    fontWeight: '500',
  },
  testInfo: {
    maxWidth: '1400px',
    margin: '30px auto 0',
    padding: '20px',
    backgroundColor: '#fff3cd',
    borderRadius: '12px',
    textAlign: 'center',
  },
  testTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#856404',
    margin: '0 0 8px 0',
  },
  testDetail: {
    fontSize: '13px',
    color: '#856404',
    margin: 0,
    fontFamily: 'monospace',
  },
};

export default CheckoutForm;