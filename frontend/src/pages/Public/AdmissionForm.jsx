import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { admissionApi } from '../../api/admission';
import { centerAPI } from '../../api/center';
import { meritListAPI } from '../../api/meritList';
import { 
  Check, Printer, RotateCcw, User, MapPin, Phone, GraduationCap, 
  Award, Heart, Target, Building, BookOpen, CreditCard, ChevronRight, Info
} from 'lucide-react';

const AdmissionForm = () => {
  const [centers, setCenters] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [feeBreakdown, setFeeBreakdown] = useState(null);
  const [submittedData, setSubmittedData] = useState(null);
  
  const { register, handleSubmit, watch, reset, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      scholarshipStatus: 'Regular'
    }
  });
  
  const applicationId = watch('applicationId');
  const selectedCenter = watch('centerId');
  
  const wantsHostel = watch('facilities.hostel');
  const wantsMess = watch('facilities.mess');
  const wantsLibrary = watch('facilities.library');
  const wantsStudyHall = watch('facilities.studyHall');

  useEffect(() => {
    fetchCenters();
  }, []);

  useEffect(() => {
    if (selectedCenter) {
      fetchFacilities(selectedCenter);
    }
  }, [selectedCenter]);

  useEffect(() => {
    if (selectedCenter) {
      handleCalculateFees();
    }
  }, [wantsHostel, wantsMess, wantsLibrary, wantsStudyHall, selectedCenter, applicationId]);

  const fetchCenters = async () => {
    try {
      const res = await centerAPI.getAll();
      if (res.data?.success) {
        setCenters(res.data.data);
      } else {
        setCenters(res.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchFacilities = async (centerId) => {
    try {
      const res = await admissionApi.getFacilities(centerId);
      if (res.success) {
        setFacilities(res.data);
      }
    } catch (error) {
      console.error('Failed to load facilities');
    }
  };

  const handleCalculateFees = async () => {
    if (!selectedCenter) return;
    try {
      const payload = {
        centerId: selectedCenter,
        applicationId: applicationId || 'DUMMY',
        selectedFacilities: {
          hostel: wantsHostel || false,
          mess: wantsMess || false,
          library: wantsLibrary || false,
          studyHall: wantsStudyHall || false
        }
      };
      const res = await admissionApi.calculateFees(payload);
      if (res.success) {
        setFeeBreakdown(res.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Live merit database lookup for public form
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      const roll = applicationId?.trim();
      if (roll && roll.length >= 3) {
        try {
          const { data } = await meritListAPI.lookupStudent(roll);
          if (data?.success && data.exists) {
            const m = data.data;
            toast.success(`Merit Record Found! 🎓 Name: ${m.fullName}. Applying scholarship benefits!`);
            
            setValue('fullName', m.fullName || '');
            setValue('education', m.course || '');
            setValue('scholarshipStatus', m.scholarshipStatus || 'Scholarship');
            
            if (m.eligibleFacilities && Array.isArray(m.eligibleFacilities)) {
              setValue('facilities.hostel', false);
              setValue('facilities.mess', false);
              setValue('facilities.library', false);
              setValue('facilities.studyHall', false);
              
              m.eligibleFacilities.forEach(f => {
                const clean = f.toLowerCase().trim();
                if (clean.includes('hostel')) setValue('facilities.hostel', true);
                if (clean.includes('mess')) setValue('facilities.mess', true);
                if (clean.includes('library')) setValue('facilities.library', true);
                if (clean.includes('study')) setValue('facilities.studyHall', true);
              });
            }
          } else {
            setValue('scholarshipStatus', 'Regular');
          }
        } catch (err) {
          // Silent
        }
      }
    }, 600);
    return () => clearTimeout(delayDebounce);
  }, [applicationId, setValue]);

  const onSubmit = async (data) => {
    try {
      const qualifyExams = [data.exam1, data.exam2, data.exam3, data.exam4].filter(Boolean);

      const payload = {
        ...data,
        qualifyExams,
        course: data.education,
        amountPaid: feeBreakdown?.totalMonthlyFee || 0,
        monthsPaid: 1, 
        paymentMode: data.paymentMode || 'Cash',
        roomType: data.roomType || 'Boys',
      };
      
      const res = await admissionApi.submitAdmission(payload);
      
      if (res.success) {
        toast.success('Admission successful!');
        setSubmittedData(res.data);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit admission');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (submittedData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded border border-gray-300 p-6 max-w-lg w-full text-center relative shadow-sm">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-gray-700" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Admission Confirmed</h2>
          <p className="text-xs text-gray-500 mb-4">Welcome to Raisina Multi-Center Study ERP.</p>
          
          <div className="bg-gray-50 border border-gray-200 rounded p-4 text-left mb-4 text-xs space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">Student Name</p>
                <p className="font-bold text-gray-800">{submittedData.student.fullName}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">RSC No (Application ID)</p>
                <p className="font-bold text-gray-800">{submittedData.student.applicationId}</p>
              </div>
            </div>
            
            <div className="bg-gray-800 text-white rounded p-3 text-center">
              <p className="text-[9px] uppercase tracking-wider text-gray-400">🎓 Permanent Registration Number (PRN)</p>
              <p className="font-mono font-extrabold text-xl tracking-widest mt-0.5">{submittedData.student.prn}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">RFID Card No</p>
                <p className="font-bold font-mono text-gray-800">{submittedData.rfidCardNo}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">Validity End</p>
                <p className="font-bold text-gray-800">{new Date(submittedData.validityEnd).toLocaleDateString()}</p>
              </div>
            </div>

            {submittedData.hostelInfo ? (
              <div className="bg-gray-100 border border-gray-200 rounded p-2 text-[11px]">
                <p className="font-bold text-gray-800">🏠 Hostel Allocated: Room {submittedData.hostelInfo.roomNumber}, Bed {submittedData.hostelInfo.bedNumber}</p>
              </div>
            ) : submittedData.student.facilities?.hostel ? (
              <div className="bg-amber-50 border border-amber-200 rounded p-2 text-[11px] text-amber-800">
                ⏳ Hostel Opted — Pending Allocation by Administrator.
              </div>
            ) : null}
          </div>
          
          <div className="flex gap-2 justify-center">
            <button onClick={handlePrint} className="flex items-center gap-1 px-4 py-2 bg-gray-800 text-white font-semibold rounded text-xs hover:bg-gray-900 transition-all">
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
            <button onClick={() => { setSubmittedData(null); reset(); }} className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 text-gray-700 font-semibold rounded text-xs hover:bg-gray-50 transition-all">
              <RotateCcw className="w-4 h-4" /> New Form
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 font-sans print:bg-white print:p-0">
      <div className="max-w-3xl mx-auto">
        
        {/* Modern Compact Header */}
        <div className="text-center mb-6 print:mb-2">
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
            Raisina Study Center
          </h1>
          <p className="text-xs text-gray-500 font-bold uppercase mt-0.5">Admission Form</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Main boxed paper form container matching the visual layout exactly */}
          <div className="bg-white border border-gray-300 rounded shadow-sm overflow-hidden text-xs text-gray-800 print:border-black print:rounded-none">
            
            {/* Row 1: RSC NO and Center */}
            <div className="grid grid-cols-2 divide-x divide-gray-300 border-b border-gray-300">
              <div className="p-3 flex items-center gap-2">
                <label className="font-bold text-gray-700 whitespace-nowrap">RSC NO: <span className="text-red-500">*</span></label>
                <input 
                  {...register('applicationId', { required: true })} 
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                  placeholder="Enter RSC Number" 
                />
              </div>
              <div className="p-3 flex items-center gap-2">
                <label className="font-bold text-gray-700 whitespace-nowrap">Center: <span className="text-red-500">*</span></label>
                <select 
                  {...register('centerId', { required: true })} 
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500 bg-white">
                  <option value="">Select Center Branch</option>
                  {centers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            {/* Row 2: Student Name */}
            <div className="p-3 border-b border-gray-300 flex items-center gap-2">
              <label className="font-bold text-gray-700 whitespace-nowrap">Student Name: <span className="text-red-500">*</span></label>
              <input 
                {...register('fullName', { required: true })} 
                className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                placeholder="Enter full student name" 
              />
            </div>

            {/* Row 3: Mobile No and Parent Mobile No */}
            <div className="grid grid-cols-2 divide-x divide-gray-300 border-b border-gray-300">
              <div className="p-3 flex items-center gap-2">
                <label className="font-bold text-gray-700 whitespace-nowrap">Mobile No: <span className="text-red-500">*</span></label>
                <input 
                  {...register('mobile', { required: true })} 
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                  placeholder="Mobile number" 
                />
              </div>
              <div className="p-3 flex items-center gap-2">
                <label className="font-bold text-gray-700 whitespace-nowrap">Parent Mobile No:</label>
                <input 
                  {...register('parentMobile')} 
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                  placeholder="Parent's mobile number" 
                />
              </div>
            </div>

            {/* Row 4: Date of Birth and Aadhar Card No */}
            <div className="grid grid-cols-2 divide-x divide-gray-300 border-b border-gray-300">
              <div className="p-3 flex items-center gap-2">
                <label className="font-bold text-gray-700 whitespace-nowrap">Date of Birth: <span className="text-gray-400 font-normal text-[10px]">(DD/MM/YYYY)</span></label>
                <input 
                  type="date" 
                  {...register('dob')} 
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                />
              </div>
              <div className="p-3 flex items-center gap-2">
                <label className="font-bold text-gray-700 whitespace-nowrap">Aadhar Card No:</label>
                <input 
                  {...register('aadhaar')} 
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                  placeholder="12-digit Aadhar number" 
                />
              </div>
            </div>

            {/* Row 5: Education and Percentage */}
            <div className="grid grid-cols-2 divide-x divide-gray-300 border-b border-gray-300">
              <div className="p-3 flex items-center gap-2">
                <label className="font-bold text-gray-700 whitespace-nowrap">Education:</label>
                <input 
                  {...register('education')} 
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                  placeholder="Highest Qualification (e.g. B.A, B.Sc)" 
                />
              </div>
              <div className="p-3 flex items-center gap-2">
                <label className="font-bold text-gray-700 whitespace-nowrap">Percentage:</label>
                <input 
                  {...register('percentage')} 
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                  placeholder="Last Qualification %" 
                />
              </div>
            </div>

            {/* Row 6: Home Address */}
            <div className="p-3 border-b border-gray-300 flex items-start gap-2">
              <label className="font-bold text-gray-700 whitespace-nowrap mt-1">Home Address:</label>
              <textarea 
                rows="2" 
                {...register('address')} 
                className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500 resize-none" 
                placeholder="Permanent Home address" 
              />
            </div>

            {/* Row 7: Local Address */}
            <div className="p-3 border-b border-gray-300 flex items-start gap-2">
              <label className="font-bold text-gray-700 whitespace-nowrap mt-1">Local Address:</label>
              <textarea 
                rows="2" 
                {...register('localAddress')} 
                className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500 resize-none" 
                placeholder="Current City local address" 
              />
            </div>

            {/* Row 8: Hobbies */}
            <div className="p-3 border-b border-gray-300 flex items-center gap-2">
              <label className="font-bold text-gray-700 whitespace-nowrap">Hobbies:</label>
              <input 
                {...register('hobbies')} 
                className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                placeholder="Reading, Chess, Sports..." 
              />
            </div>

            {/* Row 9: Qualify Exam Name */}
            <div className="p-3 border-b border-gray-300 space-y-2">
              <label className="font-bold text-gray-700 block">Qualify Exam Name:</label>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-400">1.</span>
                  <input {...register('exam1')} className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" placeholder="Exam Name" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-400">2.</span>
                  <input {...register('exam2')} className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" placeholder="Exam Name" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-400">3.</span>
                  <input {...register('exam3')} className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" placeholder="Exam Name" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-400">4.</span>
                  <input {...register('exam4')} className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" placeholder="Exam Name" />
                </div>
              </div>
            </div>

            {/* Row 10: Targeted Post */}
            <div className="p-3 border-b border-gray-300 flex items-center gap-2">
              <label className="font-bold text-gray-700 whitespace-nowrap">Targeted Post:</label>
              <input 
                {...register('targetedPost')} 
                className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                placeholder="e.g. UPSC/MPSC Officer, PSI, Bank Officer" 
              />
            </div>

            {/* Row 11: Aim of Life */}
            <div className="p-3 flex items-center gap-2">
              <label className="font-bold text-gray-700 whitespace-nowrap">Aim of Life:</label>
              <input 
                {...register('aimOfLife')} 
                className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs focus:outline-none focus:bg-white focus:border-gray-500" 
                placeholder="State your career or life goals" 
              />
            </div>

          </div>

          {/* Hidden scholarship radio input mapping */}
          <input type="hidden" {...register('scholarshipStatus')} />

          {/* Facilities Selector (Compact & Corporate) */}
          <div className="bg-white border border-gray-300 rounded p-4 shadow-sm space-y-3 print:hidden text-xs">
            <div>
              <p className="font-bold text-gray-800">Select Opted Facilities</p>
              <p className="text-[10px] text-gray-400">Select any required study rooms or hostel options.</p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'hostel', label: '🏠 Hostel Room' },
                { id: 'mess', label: '🍽️ Mess Service' },
                { id: 'library', label: '📚 Library Room' },
                { id: 'studyHall', label: '📖 Study Hall' }
              ].map((fac) => (
                <label key={fac.id} className="flex items-center gap-2 p-2 rounded border border-gray-200 hover:bg-gray-50 cursor-pointer select-none bg-white">
                  <input type="checkbox" {...register(`facilities.${fac.id}`)} className="rounded border-gray-300 focus:ring-0" />
                  <span className="font-semibold">{fac.label}</span>
                </label>
              ))}
            </div>

            {/* Room Type Selector (Shows only when Hostel is selected) */}
            {wantsHostel && (
              <div className="p-2 border border-gray-200 rounded bg-gray-50/50 flex items-center gap-4">
                <span className="font-bold text-gray-600">Hostel Gender Allocation:</span>
                <label className="cursor-pointer flex items-center gap-1.5 font-medium">
                  <input type="radio" value="Boys" {...register('roomType')} defaultChecked />
                  <span>Boys Room</span>
                </label>
                <label className="cursor-pointer flex items-center gap-1.5 font-medium">
                  <input type="radio" value="Girls" {...register('roomType')} />
                  <span>Girls Room</span>
                </label>
              </div>
            )}

            {/* Fee summary block */}
            {feeBreakdown && (
              <div className="p-3 border border-gray-200 bg-gray-50/50 rounded flex justify-between items-center font-mono">
                <div className="text-[10px] text-gray-500">
                  Estimated Fee Breakdown: {
                    Object.entries(feeBreakdown.feeBreakdown)
                      .map(([k, v]) => `${k.toUpperCase()}: ₹${v}`)
                      .join(' | ')
                  }
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Estimated Fee</span>
                  <span className="text-sm font-bold text-gray-800">₹{feeBreakdown.totalMonthlyFee} / Month</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 bg-gray-800 hover:bg-gray-900 text-white font-bold rounded text-xs transition-all shadow-sm cursor-pointer"
            >
              {isSubmitting ? 'Submitting Form...' : 'Submit Admission Application'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default AdmissionForm;
