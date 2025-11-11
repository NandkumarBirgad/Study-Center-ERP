import mongoose from "../config/db.js";
const creditCategories = [
  'Officer',
  'Sobti',
  'Alumni',
  'Student fees',
  'America'
];
const debitCategories = [
  'Newspaper',
  'Maintenance',
  'Raisina Rent',
  'Light Bill',
  'Office Boy',
  'Etc'
];

const allCategories = [...creditCategories, ...debitCategories];
const transactionSchema = new mongoose.Schema({
    details:{
        type:String,
    },
    type:{
        type:String,
        enum:['CREDIT','DEBIT']
    },
    category: {
        type: String,
        enum: {
            values: allCategories,
            message: '{VALUE} is not a supported category.'
        },
        required: [true, 'Transaction category is required.'],
        trim: true
    },
    amount:{
        type:Number,
        required:true
    },
    remark: {
        type: String,
        trim: true
    },
    date: {
        type: Date,
        default: Date.now,
        required: true
    },
    center: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Center",
        required: [true, 'Transaction must be linked to a Center.']
    },
    admission: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        default: null
    },
    deleted: {
        type: Boolean,
        default: false
    }
},{timestamps: true})

export default mongoose.model('Transaction', transactionSchema);