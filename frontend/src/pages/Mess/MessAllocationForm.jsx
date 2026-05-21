import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { admissionApi } from '../../api/admission';
import { messAllocationApi } from '../../api/messAllocation';
import { Utensils, ArrowLeft, Save } from 'lucide-react';

const MessAllocationForm = () => {
  const { prnNumber } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm();
  
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  const monthlyFees = watch('monthlyFees') || 0;
  const paidFees = watch('paidFees') || 0;
  const remainingFees = Number(monthlyFees) - Number(paidFees);

  useEffect(() => {
    fetchStudent();
  }, [prnNumber]);

  const fetchStudent = async () => {
    try {
      setLoading(true);
      const res = await admissionApi.getAdmissionById(prnNumber);
      if (res.success && res.data) {
        setStudent(res.data);
        setValue('prnNumber', prnNumber);
        setValue('fullName', res.data.fullName);
      }
    } catch (error) {
      toast.error('Failed to fetch student details. Verify PRN.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        remainingFees
      };
      const res = await messAllocationApi.createAllocation(payload);
      if (res.success) {
        toast.success('Mess allocated successfully');
        navigate('/admissions');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to allocate mess');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading student details...</div>;
  }

  if (!student) {
    return <div className="p-8 text-center text-red-500">Student not found for PRN: {prnNumber}</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-lg border hover:bg-gray-50">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Utensils className="w-6 h-6 text-orange-600" />
            Mess Allocation
          </h1>
          <p className="text-gray-500 text-sm">Assign mess plan to student</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 space-y-8">
          
          {/* Readonly Student Info */}
          <section className="bg-orange-50/50 p-6 rounded-lg border border-orange-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Student Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-gray-500 mb-1">PRN Number</label>
                <input readOnly {...register('prnNumber')} className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 font-medium text-gray-700" />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">Full Name</label>
                <input readOnly {...register('fullName')} className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 font-medium text-gray-700" />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">Mobile</label>
                <input readOnly value={student.mobile} className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 font-medium text-gray-700" />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">Course</label>
                <input readOnly value={student.courseName} className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 font-medium text-gray-700" />
              </div>
            </div>
          </section>

          {/* Allocation Fields */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Allocation Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
                <input {...register('rollNumber')} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" placeholder="e.g. 101" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Join Date *</label>
                <input type="date" {...register('joinDate', { required: 'Required' })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
              </div>
            </div>
          </section>

          {/* Fee Details */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Fee Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Fees *</label>
                <input type="number" {...register('monthlyFees', { required: 'Required' })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Paid Fees *</label>
                <input type="number" {...register('paidFees', { required: 'Required' })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Remaining Fees</label>
                <input type="number" value={remainingFees} readOnly className="w-full px-4 py-2 bg-gray-100 border rounded-lg text-gray-600 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Status</label>
                <select {...register('paymentStatus')} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none">
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>
          </section>

          <div className="flex justify-end pt-4 border-t">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 bg-orange-600 text-white px-6 py-2.5 rounded-lg hover:bg-orange-700 transition disabled:opacity-70"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'Saving...' : 'Save Allocation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MessAllocationForm;
