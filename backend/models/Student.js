import mongoose from "mongoose";


const studentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  otp: { type: String }, // New field for OTP
  otpExpiry: { type: Date } // New field for OTP expiration
});

const Student = mongoose.model("Student", studentSchema);

export default Student;