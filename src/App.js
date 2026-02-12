import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import React from 'react'
import CheckoutForm from './CheckoutForm';

const App = () => {
  const stripePromise = loadStripe("pk_test_51S88m1EbqlcXb1bbE2qiun5QpBbRhA2sZyX4qciW23EYrXKHLa09LLwPbVtAbqR4KNvwOO2VjbVZ4BtFPay85USZ00yZgr5m8y");
                                    
  return (
<Elements stripe={stripePromise}>
  <CheckoutForm />
</Elements>
  )
}

export default App