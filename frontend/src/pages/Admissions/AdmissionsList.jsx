import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { admissionApi } from '../../api/admission';
import { Search, Printer, Trash2, FileText, Bed, Utensils, Book } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const AdmissionsList = () => {
  const navigate = useNavigate();
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAdmissions();
  }, []);

  const fetchAdmissions = async () => {
    try {
      setLoading(true);
      const res = await admissionApi.getAdmissions();
      if (res.success) {
        setAdmissions(res.data);
      }
    } catch (error) {
      toast.error('Failed to fetch admissions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this admission?')) {
      try {
        const res = await admissionApi.deleteAdmission(id);
        if (res.success) {
          toast.success('Admission deleted successfully');
          fetchAdmissions();
        }
      } catch (error) {
        toast.error('Failed to delete admission');
      }
    }
  };

  const handlePrint = (admission) => {
    // Generate a simple print layout
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Admission Form - ${admission.admissionNo}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #ccc; padding-bottom: 20px; }
            h1 { color: #2563eb; margin: 0; }
            .content { margin-top: 30px; }
            .row { display: flex; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 10px; }
            .label { font-weight: bold; width: 200px; color: #555; }
            .value { color: #222; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #888; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Raisina Training Center</h1>
            <h2>Admission Details</h2>
          </div>
          <div class="content">
            <div class="row"><div class="label">Admission No:</div><div class="value">${admission.admissionNo}</div></div>
            <div class="row"><div class="label">Receipt No:</div><div class="value">${admission.receiptNo}</div></div>
            <div class="row"><div class="label">RSC NO:</div><div class="value">${admission.rscNo || ''}</div></div>
            <div class="row"><div class="label">Center:</div><div class="value">${admission.center || ''}</div></div>
            <div class="row"><div class="label">Scholarship Status:</div><div class="value">${admission.scholarshipStatus || 'Not Scholarship'}</div></div>
            <div class="row"><div class="label">Student Name:</div><div class="value">${admission.fullName}</div></div>
            <div class="row"><div class="label">Mobile No:</div><div class="value">${admission.mobile}</div></div>
            <div class="row"><div class="label">Parent Mobile No:</div><div class="value">${admission.parentMobile || ''}</div></div>
            <div class="row"><div class="label">Date of Birth:</div><div class="value">${admission.dob ? format(new Date(admission.dob), 'dd MMM yyyy') : ''}</div></div>
            <div class="row"><div class="label">Aadhar Card No:</div><div class="value">${admission.aadhaar || ''}</div></div>
            <div class="row"><div class="label">Education:</div><div class="value">${admission.education || ''}</div></div>
            <div class="row"><div class="label">Percentage:</div><div class="value">${admission.percentage || ''}</div></div>
            <div class="row"><div class="label">Home Address:</div><div class="value">${admission.address}</div></div>
            <div class="row"><div class="label">Local Address:</div><div class="value">${admission.localAddress || ''}</div></div>
            <div class="row"><div class="label">Hobbies:</div><div class="value">${admission.hobbies || ''}</div></div>
            <div class="row"><div class="label">Qualify Exam 1:</div><div class="value">${admission.qualifyExam1 || ''}</div></div>
            <div class="row"><div class="label">Targeted Post:</div><div class="value">${admission.targetedPost || ''}</div></div>
            <div class="row"><div class="label">Aim of Life:</div><div class="value">${admission.aimOfLife || ''}</div></div>
          </div>
          <div class="footer">
            <p>This is a system generated form.</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const filteredAdmissions = admissions.filter(adm => 
    adm.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    adm.admissionNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    adm.mobile.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admissions</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and view all student admissions</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search admissions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Admission Details</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student Info</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Center Info</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Education</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    Loading admissions...
                  </td>
                </tr>
              ) : filteredAdmissions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">No admissions found</p>
                    <p className="text-sm text-gray-400 mt-1">Try adjusting your search</p>
                  </td>
                </tr>
              ) : (
                filteredAdmissions.map((adm) => (
                  <tr key={adm._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">{adm.admissionNo}</span>
                        <span className="text-xs text-gray-500">Rec: {adm.receiptNo}</span>
                        <span className="text-xs text-gray-400 mt-0.5">{adm.createdAt ? format(new Date(adm.createdAt), 'MMM dd, yyyy') : ''}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">{adm.fullName}</span>
                        <span className="text-sm text-gray-500">{adm.mobile}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-900">Center: {adm.center || 'N/A'}</span>
                        <span className="text-xs text-gray-500">RSC: {adm.rscNo || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-900">{adm.education || 'N/A'}</span>
                        <span className="text-xs text-gray-500">{adm.percentage || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/hostels/create/${adm.admissionNo}`)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Hostel Allocation"
                        >
                          <Bed className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/mess/create/${adm.admissionNo}`)}
                          className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                          title="Mess Allocation"
                        >
                          <Utensils className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/library/create/${adm.admissionNo}`)}
                          className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Library Allocation"
                        >
                          <Book className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePrint(adm)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Print Receipt"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(adm._id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Admission"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdmissionsList;
