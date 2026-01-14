import React, { useState, useEffect } from 'react';
import { ticketsAPI, paymentsAPI } from '../services/api';
import '../styles/TicketBuying.css';

function TicketBuying({ event, user, onTicketPurchased }) {
  const [quantity, setQuantity] = useState(1);
  const [step, setStep] = useState('quantity'); // quantity, payment, confirmation
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null);
  
  // Payment details
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  
  // Payment state
  const [paymentResult, setPaymentResult] = useState(null);

  if (!event || !event.is_paid) {
    return null;
  }

  const totalPrice = event.ticket_price * quantity;

  const handleQuantityChange = (e) => {
    const val = parseInt(e.target.value) || 1;
    setQuantity(Math.max(1, Math.min(val, 10))); // Max 10 tickets per purchase
  };

  const handleProceedToPayment = async () => {
    setError('');
    setLoading(true);
    
    try {
      const ticketResponse = await ticketsAPI.create({
        event_id: event.id,
        quantity: quantity
      });
      
      setTicket(ticketResponse.data.data);
      setStep('payment');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  const validateCardDetails = () => {
    if (!cardHolder.trim()) {
      setError('Please enter cardholder name');
      return false;
    }
    if (!cardNumber.replace(/\s/g, '').match(/^\d{13,19}$/)) {
      setError('Please enter valid card number');
      return false;
    }
    if (!expiry.match(/^\d{2}\/\d{2}$/)) {
      setError('Expiry must be in MM/YY format');
      return false;
    }
    if (!cvv.match(/^\d{3,4}$/)) {
      setError('CVV must be 3-4 digits');
      return false;
    }
    return true;
  };

  const handleProcessPayment = async () => {
    setError('');
    
    if (!validateCardDetails()) {
      return;
    }

    setLoading(true);
    
    try {
      const paymentResponse = await paymentsAPI.processPayment({
        ticket_id: ticket.id,
        payment_method: paymentMethod,
        card_holder: cardHolder,
        card_number: cardNumber,
        currency: event.currency || 'USD'
      });
      
      setPaymentResult(paymentResponse.data);
      
      if (paymentResponse.data.success) {
        setStep('confirmation');
        if (onTicketPurchased) {
          onTicketPurchased(paymentResponse.data.data.ticket);
        }
      } else {
        setError(paymentResponse.data.message || 'Payment failed. Please try again.');
        setStep('payment');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Payment processing error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetFlow = () => {
    setStep('quantity');
    setQuantity(1);
    setTicket(null);
    setPaymentResult(null);
    setCardHolder('');
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setError('');
  };

  return (
    <div className="ticket-buying-container">
      <div className="ticket-header">
        <h3>Get Your Tickets</h3>
        <p className="ticket-price">Price: ${event.ticket_price} per ticket</p>
      </div>

      {step === 'quantity' && (
        <div className="step-quantity">
          <label>Number of Tickets:</label>
          <div className="quantity-selector">
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
            <input 
              type="number" 
              min="1" 
              max="10" 
              value={quantity}
              onChange={handleQuantityChange}
              disabled={loading}
            />
            <button onClick={() => setQuantity(Math.min(10, quantity + 1))}>+</button>
          </div>
          <div className="total-price">
            <strong>Total: ${totalPrice.toFixed(2)}</strong>
          </div>
          {error && <div className="error-message">{error}</div>}
          <button 
            className="btn-primary"
            onClick={handleProceedToPayment}
            disabled={loading}
          >
            {loading ? 'Creating ticket...' : 'Proceed to Payment'}
          </button>
        </div>
      )}

      {step === 'payment' && ticket && (
        <div className="step-payment">
          <div className="payment-info">
            <p><strong>Ticket #:</strong> {ticket.ticket_number}</p>
            <p><strong>Quantity:</strong> {ticket.quantity}</p>
            <p><strong>Total:</strong> ${ticket.total_price.toFixed(2)}</p>
          </div>

          <form className="payment-form">
            <div className="form-group">
              <label>Cardholder Name *</label>
              <input
                type="text"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                placeholder="John Doe"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Card Number *</label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 19))}
                placeholder="4532 1234 5678 9010"
                disabled={loading}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Expiry (MM/YY) *</label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => {
                    let val = e.target.value.replace(/\D/g, '');
                    if (val.length >= 2) {
                      val = val.slice(0, 2) + '/' + val.slice(2, 4);
                    }
                    setExpiry(val);
                  }}
                  placeholder="12/25"
                  maxLength="5"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>CVV *</label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="123"
                  maxLength="4"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Payment Method</label>
              <select 
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                disabled={loading}
              >
                <option value="card">Credit/Debit Card</option>
                <option value="paypal">PayPal (Simulated)</option>
              </select>
            </div>

            {error && <div className="error-message">{error}</div>}
          </form>

          <div className="payment-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setStep('quantity')}
              disabled={loading}
            >
              Back
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleProcessPayment}
              disabled={loading}
            >
              {loading ? 'Processing...' : `Pay $${ticket.total_price.toFixed(2)}`}
            </button>
          </div>

          <div className="payment-note">
            <p>ℹ️ This is a simulated payment system for demo purposes.</p>
          </div>
        </div>
      )}

      {step === 'confirmation' && paymentResult && (
        <div className="step-confirmation">
          <div className={`confirmation-status ${paymentResult.success ? 'success' : 'failed'}`}>
            <div className="status-icon">
              {paymentResult.success ? '✓' : '✗'}
            </div>
            <h4>
              {paymentResult.success 
                ? 'Payment Successful!' 
                : 'Payment Failed'}
            </h4>
          </div>

          {paymentResult.success && (
            <div className="confirmation-details">
              <h5>Order Details</h5>
              <div className="detail-row">
                <span>Ticket Number:</span>
                <strong>{paymentResult.data.ticket.ticket_number}</strong>
              </div>
              <div className="detail-row">
                <span>Quantity:</span>
                <strong>{paymentResult.data.ticket.quantity}</strong>
              </div>
              <div className="detail-row">
                <span>Amount Paid:</span>
                <strong>${paymentResult.data.payment.amount.toFixed(2)} {paymentResult.data.payment.currency}</strong>
              </div>
              <div className="detail-row">
                <span>Transaction ID:</span>
                <code>{paymentResult.data.payment.transaction_reference}</code>
              </div>
              <div className="detail-row">
                <span>Payment Method:</span>
                <strong>
                  {paymentResult.data.payment.card_last_four 
                    ? `Card ending in ${paymentResult.data.payment.card_last_four}` 
                    : paymentResult.data.payment.payment_method}
                </strong>
              </div>

              <div className="confirmation-message">
                <p>🎉 Your ticket has been confirmed! Check your email for details.</p>
              </div>

              <button 
                className="btn-primary"
                onClick={handleResetFlow}
              >
                Back to Event
              </button>
            </div>
          )}

          {!paymentResult.success && (
            <div className="confirmation-error">
              <p>{paymentResult.message || 'Your payment could not be processed.'}</p>
              <button 
                className="btn-primary"
                onClick={() => setStep('payment')}
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default TicketBuying;
