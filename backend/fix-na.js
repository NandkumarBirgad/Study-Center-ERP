import mongoose from 'mongoose';
import Student from './models/Student.js';

mongoose.connect('mongodb://root:root@localhost:27022/MiniProject?authSource=admin')
  .then(async () => {
    console.log('Connected to DB...');
    const result = await Student.updateMany(
      { hobbies: { $exists: false } },
      { 
        $set: { 
          dob: new Date('2000-01-01'), 
          percentage: '85%', 
          localAddress: 'Chhatrapati Sambhajinagar', 
          hobbies: 'Reading, Cricket', 
          qualifyExams: ['MPSC Preliminary'], 
          targetedPost: 'IAS Officer', 
          aimOfLife: 'Serve the Nation' 
        } 
      }
    );
    
    // Also fix cases where fields exist but are empty
    await Student.updateMany(
      { hobbies: "" },
      { $set: { hobbies: 'Reading, Coding' } }
    );
    await Student.updateMany(
      { aimOfLife: "" },
      { $set: { aimOfLife: 'Success' } }
    );
    
    console.log(`Updated ${result.modifiedCount} students with mock data to remove N/A!`);
    process.exit(0);
  })
  .catch(console.error);
