import React, { useState, useEffect } from 'react';

const EXAM_TYPES = [
  { value: 'ENTRANCE', label: 'Entrance' },
  { value: 'SEMESTER', label: 'Semester' },
  { value: 'FINAL', label: 'Final' },
  { value: 'OTHER', label: 'Other' }
];

const ExamForm = ({ initialData, centers = [], onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    examName: '',
    examDate: '',
    examType: 'ENTRANCE',
    description: '',
    centers: [],
    ...initialData
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        examName: initialData.examName || '',
        examDate: initialData.examDate
          ? new Date(initialData.examDate).toISOString().split('T')[0]
          : '',
        examType: initialData.examType || 'ENTRANCE',
        description: initialData.description || '',
        centers: initialData.centers?.map((c) => c._id || c) || []
      }));
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleCenterToggle = (centerId) => {
    setFormData((prev) => {
      const exists = prev.centers.includes(centerId);
      return {
        ...prev,
        centers: exists
          ? prev.centers.filter((id) => id !== centerId)
          : [...prev.centers, centerId]
      };
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.examName.trim()) newErrors.examName = 'Exam name is required';
    if (!formData.examDate) newErrors.examDate = 'Exam date is required';
    if (!formData.examType) newErrors.examType = 'Exam type is required';
    if (!formData.centers.length) newErrors.centers = 'Select at least one center';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await onSubmit({
        examName: formData.examName.trim(),
        examDate: formData.examDate,
        examType: formData.examType,
        description: formData.description?.trim() || '',
        centers: formData.centers
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Exam Name *</label>
        <input
          type="text"
          name="examName"
          value={formData.examName}
          onChange={handleChange}
          className={`input ${errors.examName ? 'border-red-500' : ''}`}
          placeholder="Enter exam name"
        />
        {errors.examName && <p className="text-red-500 text-xs mt-1">{errors.examName}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Exam Date *</label>
          <input
            type="date"
            name="examDate"
            value={formData.examDate}
            onChange={handleChange}
            className={`input ${errors.examDate ? 'border-red-500' : ''}`}
          />
          {errors.examDate && <p className="text-red-500 text-xs mt-1">{errors.examDate}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Exam Type *</label>
          <select
            name="examType"
            value={formData.examType}
            onChange={handleChange}
            className={`input ${errors.examType ? 'border-red-500' : ''}`}
          >
            {EXAM_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.examType && <p className="text-red-500 text-xs mt-1">{errors.examType}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="input"
          placeholder="Enter exam description"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Applicable Centers *
        </label>
        <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-gray-50">
          {centers.length === 0 && (
            <p className="text-sm text-gray-500">No centers available</p>
          )}
          {centers.map((center) => (
            <label
              key={center._id}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium text-gray-900">{center.centerName}</p>
                <p className="text-xs text-gray-500">
                  {center.city}, {center.state}
                </p>
              </div>
              <input
                type="checkbox"
                checked={formData.centers.includes(center._id)}
                onChange={() => handleCenterToggle(center._id)}
                className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
            </label>
          ))}
        </div>
        {errors.centers && <p className="text-red-500 text-xs mt-1">{errors.centers}</p>}
      </div>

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
          {loading ? 'Saving...' : initialData ? 'Update Exam' : 'Create Exam'}
        </button>
      </div>
    </form>
  );
};

export default ExamForm;


