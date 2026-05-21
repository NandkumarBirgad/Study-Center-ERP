import React, { useState, useEffect } from 'react';
import { Plus, Hotel, UserCheck, AlertCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { hostelApi } from '../../api/hostel';
import { centerAPI } from '../../api/center';

const HostelsList = () => {
  const [rooms, setRooms] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Add Room Form State
  const [showForm, setShowForm] = useState(false);
  const [newRoom, setNewRoom] = useState({ centerId: '', roomNumber: '', roomType: 'Boys', totalBeds: 4 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [roomsRes, pendingRes, centersRes] = await Promise.all([
        hostelApi.getRooms(),
        hostelApi.getPendingAllocations(),
        centerAPI.getAll()
      ]);
      
      if (roomsRes.success) setRooms(roomsRes.data);
      if (pendingRes.success) setPendingStudents(pendingRes.data);
      if (centersRes.data.success) setCenters(centersRes.data.data);
    } catch (error) {
      toast.error('Failed to fetch hostel data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    try {
      const res = await hostelApi.createRoom({
        ...newRoom,
        totalBeds: parseInt(newRoom.totalBeds)
      });
      if (res.success) {
        toast.success('Room created successfully');
        setShowForm(false);
        setNewRoom({ centerId: '', roomNumber: '', roomType: 'Boys', totalBeds: 4 });
        fetchData();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create room');
    }
  };

  const handleAutoAllocate = async (studentId, centerId, roomType) => {
    try {
      const res = await hostelApi.allocateBed({ studentId, centerId, roomType });
      if (res.success) {
        toast.success(res.message);
        fetchData();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to allocate bed');
    }
  };

  if (loading) return <div className="flex justify-center p-12"><RefreshCw className="w-8 h-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hostel Allocation</h1>
          <p className="text-gray-600 mt-1">Manage rooms and auto-allocate beds to students</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add New Room
        </button>
      </div>

      {/* Add Room Form */}
      {showForm && (
        <div className="card border-t-4 border-t-blue-600">
          <h2 className="text-lg font-bold mb-4">Add New Room</h2>
          <form onSubmit={handleCreateRoom} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">Center</label>
              <select required value={newRoom.centerId} onChange={(e) => setNewRoom({...newRoom, centerId: e.target.value})} className="input">
                <option value="">Select Center...</option>
                {centers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Room No.</label>
              <input required type="text" value={newRoom.roomNumber} onChange={(e) => setNewRoom({...newRoom, roomNumber: e.target.value})} className="input" placeholder="e.g. 101" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select required value={newRoom.roomType} onChange={(e) => setNewRoom({...newRoom, roomType: e.target.value})} className="input">
                <option value="Boys">Boys</option>
                <option value="Girls">Girls</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Total Beds</label>
              <input required type="number" min="1" max="10" value={newRoom.totalBeds} onChange={(e) => setNewRoom({...newRoom, totalBeds: e.target.value})} className="input" />
            </div>
            <div>
              <button type="submit" className="w-full bg-blue-600 text-white font-medium py-2 px-4 rounded-lg hover:bg-blue-700">Save Room</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Allocations List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-gray-800">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Pending Allocations ({pendingStudents.length})
            </h2>
            
            <div className="space-y-3">
              {pendingStudents.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No pending students.</p>
              ) : (
                pendingStudents.map(student => {
                  // Extremely basic logic to guess room type from course/data, defaulting to Boys for demo
                  // In real app, we would have gender in Student schema
                  const assignedType = 'Boys'; 
                  
                  return (
                    <div key={student._id} className="p-3 border border-amber-100 bg-amber-50 rounded-lg flex flex-col gap-3">
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{student.fullName}</p>
                        <p className="text-xs text-gray-600">ID: {student.applicationId}</p>
                      </div>
                      <button 
                        onClick={() => handleAutoAllocate(student._id, student.centerId, assignedType)}
                        className="w-full bg-amber-500 text-white text-xs font-bold py-2 rounded shadow-sm hover:bg-amber-600 transition flex items-center justify-center gap-1"
                      >
                        <UserCheck className="w-4 h-4" />
                        Auto Allocate Bed
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Existing Rooms */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rooms.length === 0 ? (
              <div className="col-span-2 text-center text-gray-500 py-12 card border border-dashed border-gray-300">
                <Hotel className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p>No rooms created yet.</p>
              </div>
            ) : (
              rooms.map(room => (
                <div key={room._id} className="card relative overflow-hidden">
                  <div className={`absolute top-0 right-0 w-16 h-16 transform translate-x-8 -translate-y-8 rotate-45 ${room.roomType === 'Boys' ? 'bg-blue-500' : 'bg-pink-500'}`}></div>
                  
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Room {room.roomNumber}</h3>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{room.roomType} Hostel</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${room.occupiedBeds >= room.totalBeds ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {room.occupiedBeds} / {room.totalBeds} Occupied
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    <p className="text-xs font-bold text-gray-400 uppercase">Allocated Beds:</p>
                    {room.allocations.length === 0 ? (
                      <p className="text-sm text-gray-400 italic">Room is empty</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {room.allocations.map((alloc, idx) => (
                          <div key={idx} className="bg-gray-50 p-2 rounded border border-gray-100 flex items-center gap-2">
                            <span className="font-bold text-blue-600 text-xs bg-blue-100 px-1.5 py-0.5 rounded">{alloc.bedNumber}</span>
                            <span className="text-xs text-gray-700 truncate font-medium" title={alloc.studentId?.fullName}>
                              {alloc.studentId?.fullName || 'Unknown Student'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostelsList;