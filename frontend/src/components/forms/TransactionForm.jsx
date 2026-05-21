import React, { useState } from "react";

const TransactionForm = ({
  initialData,
  centers,
  students,
  onSubmit,
  onCancel,
  isFixedType = false,
}) => {
  const [formData, setFormData] = useState({
    type: initialData?.type || "CREDIT",
    category: initialData?.category || "",
    amount: initialData?.amount || "",
    description: initialData?.description || initialData?.details || "",
    date: initialData?.date 
      ? (typeof initialData.date === 'string' 
          ? initialData.date.split('T')[0] 
          : new Date(initialData.date).toISOString().split('T')[0])
      : new Date().toISOString().split("T")[0],
    center: initialData?.center?._id || initialData?.center || "",
    student: initialData?.student?._id || initialData?.student || initialData?.admission?._id || initialData?.admission || "",
    paymentMethod: initialData?.paymentMethod || "Cash",
    referenceNumber: initialData?.referenceNumber || "",
    remark: initialData?.remark || "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // ✅ Backend-synced categories
  const categories = {
    CREDIT: [
      "Officer",
      "Sobti",
      "Alumni",
      "Student fees",
      "America",
      "Hostel Fee",
      "Mess Fee",
      "Admission Fee",
      "Other Income",
    ],
    DEBIT: [
      "Newspaper",
      "Maintenance",
      "Raisina Rent",
      "Light Bill",
      "Office Boy",
      "Etc",
      "Other Expense",
    ],
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "type") updated.category = ""; // Reset category when switching type
      return updated;
    });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = "Amount must be greater than 0";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    if (!formData.center) {
      newErrors.center = "Please select a center";
    }

    if (!formData.date) {
      newErrors.date = "Date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type *
          </label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="input"
            disabled={isFixedType}
          >
            <option value="CREDIT">Income</option>
            <option value="DEBIT">Expense</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={`input ${errors.category ? "border-red-500" : ""}`}
          >
            <option value="">Select category</option>
            {categories[formData.type].map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-red-500 text-sm mt-1">{errors.category}</p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount (₹) *
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className={`input ${errors.amount ? "border-red-500" : ""}`}
            placeholder="Enter amount"
            min="1"
            step="0.01"
          />
          {errors.amount && (
            <p className="text-red-500 text-sm mt-1">{errors.amount}</p>
          )}
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date *
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className={`input ${errors.date ? "border-red-500" : ""}`}
          />
          {errors.date && (
            <p className="text-red-500 text-sm mt-1">{errors.date}</p>
          )}
        </div>

        {/* Center */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Center *
          </label>
          <select
            name="center"
            value={formData.center}
            onChange={handleChange}
            className={`input ${errors.center ? "border-red-500" : ""}`}
          >
            <option value="">Select a center</option>
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.centerName}
              </option>
            ))}
          </select>
          {errors.center && (
            <p className="text-red-500 text-sm mt-1">{errors.center}</p>
          )}
        </div>

        {/* Student (Optional) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Student (Optional)
          </label>
          <select
            name="student"
            value={formData.student}
            onChange={handleChange}
            className="input"
          >
            <option value="">Select a student</option>
            {students && students.map((student) => (
              <option key={student._id} value={student._id}>
                {student.studentName || student.firstName || 'N/A'} ({student.rscNumber || 'N/A'})
              </option>
            ))}
          </select>
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Method
          </label>
          <select
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
            className="input"
          >
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="UPI">UPI</option>
            <option value="Cheque">Cheque</option>
            <option value="Card">Card</option>
          </select>
        </div>

        {/* Reference Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reference Number
          </label>
          <input
            type="text"
            name="referenceNumber"
            value={formData.referenceNumber}
            onChange={handleChange}
            className="input"
            placeholder="Enter reference number"
          />
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="input"
            placeholder="Enter transaction description"
          />
        </div>

        {/* Remark */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Remark
          </label>
          <textarea
            name="remark"
            value={formData.remark}
            onChange={handleChange}
            rows="2"
            className="input"
            placeholder="Enter any additional remarks"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={loading}
        >
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading
            ? "Saving..."
            : initialData
            ? "Update Transaction"
            : "Create Transaction"}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;
