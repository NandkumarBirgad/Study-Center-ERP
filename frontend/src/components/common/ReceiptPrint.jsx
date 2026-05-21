import React from 'react';

// Simple number to words function
const numberToWords = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '';
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty ', 'Thirty ', 'Forty ', 'Fifty ', 'Sixty ', 'Seventy ', 'Eighty ', 'Ninety '];

  let n = parseInt(num);
  if (n === 0) return 'Zero Rupees Only';

  const convert = (val) => {
    let str = '';
    if (val >= 100) {
      str += a[Math.floor(val / 100)] + 'Hundred ';
      val %= 100;
    }
    if (val > 0) {
      if (val < 20) {
        str += a[val];
      } else {
        str += b[Math.floor(val / 10)] + a[val % 10];
      }
    }
    return str;
  };

  let res = '';
  if (Math.floor(n / 10000000) > 0) {
    res += convert(Math.floor(n / 10000000)) + 'Crore ';
    n %= 10000000;
  }
  if (Math.floor(n / 100000) > 0) {
    res += convert(Math.floor(n / 100000)) + 'Lakh ';
    n %= 100000;
  }
  if (Math.floor(n / 1000) > 0) {
    res += convert(Math.floor(n / 1000)) + 'Thousand ';
    n %= 1000;
  }
  if (n > 0) {
    res += convert(n);
  }

  return res.trim() + ' Rupees Only';
};

const ReceiptPrint = ({
  receiptNo,
  paymentDate,
  studentName,
  prn,
  applicationId,
  mobile,
  course,
  scholarshipStatus,
  facilitiesOpted = [],
  items = [],
  paymentMode = 'Cash',
  transactionId,
  remarks,
  validityEnd,
}) => {
  const totalAmount = items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  const formattedDate = paymentDate ? new Date(paymentDate).toLocaleString() : new Date().toLocaleString();

  return (
    <div className="printable-receipt border-2 border-black p-6 rounded-lg bg-white text-black text-left max-w-2xl mx-auto shadow-sm">
      
      {/* Header */}
      <div className="text-center border-b-2 border-double border-black pb-4 mb-4">
        <h1 className="text-2xl font-bold tracking-wider uppercase">RAISINA STUDY CENTER & LIBRARY</h1>
        <p className="text-xs uppercase tracking-widest mt-1">Empowering Minds, Shaping Futures</p>
        <p className="text-xs mt-1 font-medium">Head Office: Aurangabad Road, Beed Bypass, Chatrapati Sambhajinagar</p>
        <p className="text-xs">Contact: +91 98765 43210 | Email: support@raisina.org</p>
      </div>

      <div className="text-center my-3">
        <span className="border border-black px-4 py-1 text-sm font-bold uppercase tracking-widest bg-gray-100">
          FEES RECEIPT
        </span>
      </div>

      {/* Meta Info Grid */}
      <div className="grid grid-cols-2 gap-4 text-xs font-mono border-b border-black pb-3 mb-3">
        <div>
          <p><strong>Receipt No  :</strong> {receiptNo || 'N/A'}</p>
          <p><strong>Date & Time :</strong> {formattedDate}</p>
          <p><strong>Pay Mode    :</strong> {paymentMode} {transactionId ? `(${transactionId})` : ''}</p>
        </div>
        <div className="text-right">
          <p><strong>Student PRN :</strong> {prn || 'N/A'}</p>
          <p><strong>App ID      :</strong> {applicationId || 'N/A'}</p>
          <p><strong>Valid Upto  :</strong> {validityEnd ? new Date(validityEnd).toLocaleDateString() : 'N/A'}</p>
        </div>
      </div>

      {/* Student Details */}
      <div className="bg-gray-50 border border-gray-300 rounded p-3 mb-4 text-xs space-y-1">
        <div className="grid grid-cols-2">
          <p><strong>Student Name :</strong> <span className="uppercase">{studentName}</span></p>
          <p><strong>Mobile No     :</strong> {mobile || 'N/A'}</p>
        </div>
        <div className="grid grid-cols-2">
          <p><strong>Course/Class  :</strong> {course || 'Competitive Exams'}</p>
          <p><strong>Scholarship  :</strong> 
            <span className={`ml-1 font-bold ${scholarshipStatus === 'Scholarship' ? 'text-purple-800' : 'text-gray-800'}`}>
              {scholarshipStatus === 'Scholarship' ? '🎓 YES (Scholarship)' : '👤 NO (Regular)'}
            </span>
          </p>
        </div>
        {facilitiesOpted.length > 0 && (
          <p><strong>Facilities   :</strong> {facilitiesOpted.join(', ')}</p>
        )}
      </div>

      {/* Fees Particulars Table */}
      <table className="w-full text-xs border border-black mb-4">
        <thead>
          <tr className="bg-gray-100 border-b border-black">
            <th className="border-r border-black p-2 text-left w-12">S.No.</th>
            <th className="border-r border-black p-2 text-left">Particulars / Facility</th>
            <th className="border-r border-black p-2 text-center w-24">Month / Period</th>
            <th className="border-r border-black p-2 text-right w-20">Rate (₹)</th>
            <th className="border-r border-black p-2 text-right w-16">Fine (₹)</th>
            <th className="p-2 text-right w-24">Total (₹)</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx} className="border-b border-black last:border-b-0">
              <td className="border-r border-black p-2 text-center">{idx + 1}</td>
              <td className="border-r border-black p-2 font-medium">{item.description}</td>
              <td className="border-r border-black p-2 text-center font-mono">{item.period || '—'}</td>
              <td className="border-r border-black p-2 text-right font-mono">₹{(Number(item.rate) || 0).toLocaleString()}</td>
              <td className="border-r border-black p-2 text-right text-red-700 font-mono">₹{(Number(item.fine) || 0).toLocaleString()}</td>
              <td className="p-2 text-right font-bold font-mono">₹{(Number(item.total) || 0).toLocaleString()}</td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr>
              <td colSpan="6" className="p-6 text-center text-gray-500 font-medium italic">No payment details available</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Grand Total section */}
      <div className="border border-black p-3 mb-4 rounded bg-gray-50 flex items-center justify-between text-xs font-mono">
        <div>
          <p className="text-[10px] uppercase text-gray-500">Amount in Words</p>
          <p className="font-bold text-gray-900 capitalize">{numberToWords(totalAmount)}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase text-gray-500">Grand Total</p>
          <p className="text-lg font-extrabold text-black">₹{totalAmount.toLocaleString()}.00</p>
        </div>
      </div>

      {remarks && (
        <div className="text-[11px] font-mono mb-6 bg-yellow-50/50 border border-yellow-100 p-2 rounded">
          <strong>Remarks: </strong> {remarks}
        </div>
      )}

      {/* Footer Notes and Signatures */}
      <div className="grid grid-cols-2 gap-8 text-xs pt-8 border-t border-dashed border-gray-400 font-mono">
        <div className="space-y-4">
          <p className="italic text-[10px] text-gray-500 leading-relaxed">
            Note:<br />
            1. Fees once paid are non-refundable & non-transferable.<br />
            2. Scholarship facility is valid for 6 months from admission date.
          </p>
          <div className="pt-4 border-t border-gray-300 w-36 text-center text-[10px] text-gray-400">
            Student's Signature
          </div>
        </div>
        <div className="flex flex-col justify-between items-end">
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-wider text-gray-400">Raisina Study Center</p>
            <p className="text-[10px] font-bold mt-1">Authorized Seal & Signature</p>
          </div>
          <div className="pt-4 border-t border-gray-300 w-36 text-center text-[10px] text-gray-400">
            Accounts In-Charge
          </div>
        </div>
      </div>

      {/* Print Instructions */}
      <div className="mt-6 text-center text-[10px] text-gray-400 font-mono border-t border-gray-100 pt-3 print:hidden">
        Press <strong>Print</strong> button below to print or save as PDF.
      </div>
    </div>
  );
};

export default ReceiptPrint;
