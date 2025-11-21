import React from 'react';

export default function ReceiptButton({ rentalId }) {
  function openReceipt(){
    window.open(`http://localhost:4000/api/rentals/${rentalId}/receipt`, '_blank');
  }
  return <button className="btn small" onClick={openReceipt}>Receipt</button>;
}
