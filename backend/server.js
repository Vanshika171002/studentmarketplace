import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import crypto from "crypto"; // Import crypto for generating tokens
import Student from "./models/Student.js";
// import { sendVerificationEmail } from "./emailService.js"; // Import the email service
import { sendOTP } from "./emailService.js";

const app = express();
app.use(express.json());
app.use(cors());

// --- Connect MongoDB ---
mongoose.connect("mongodb://127.0.0.1:27017/student-market", {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Error:", err));

// --- Utility: Validate Student ID ---
function isValidStudentId(studentId) {
  // Example: only allow official college emails
  return studentId.endsWith("@igdtuw.ac.in");
}



// --- Register ---
app.post("/api/auth/register", async (req, res) => {
    const { studentId, password } = req.body;

    if (!isValidStudentId(studentId)) {
        return res.status(400).json({ msg: "Invalid student ID. Use your college email." });
    }

    const existing = await Student.findOne({ studentId });
    if (existing) {
        return res.status(400).json({ msg: "Student already registered" });
    }

    try {
        const hashed = await bcrypt.hash(password, 10);
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60000); // 10 minutes from now

        const newStudent = new Student({ 
            studentId, 
            password: hashed,
            otp,
            otpExpiry
        });
        await newStudent.save();

        // ⚡ Await the email sending to check for errors
        await sendOTP(studentId, otp);

        res.json({ msg: "Registration successful! Please check your email for the OTP." });
    } catch (error) {
        // ⚡ If anything goes wrong, including saving to DB or sending email, return an error
        console.error("Registration failed:", error);
        return res.status(500).json({ msg: "Registration failed. Please try again later." });
    }
});


// --- New Route: Verify Email ---
// --- New Route: Verify OTP ---
app.post("/api/auth/verify-otp", async (req, res) => {
  const { studentId, otp } = req.body;
  const student = await Student.findOne({ studentId });

  if (!student) {
    return res.status(400).json({ msg: "Student not found." });
  }

  if (student.otp !== otp || new Date() > student.otpExpiry) {
    return res.status(400).json({ msg: "Invalid or expired OTP." });
  }

  student.isVerified = true;
  student.otp = undefined;
  student.otpExpiry = undefined;
  await student.save();

  res.json({ msg: "OTP verified successfully! You can now log in." });
});
// --- Login ---
// --- Login ---
app.post("/api/auth/login", async (req, res) => {
  const { studentId, password } = req.body;
  const student = await Student.findOne({ studentId });

  if (!student) {
    return res.status(400).json({ msg: "Student not found" });
  }

  if (!student.isVerified) {
    return res.status(400).json({ msg: "Please verify your email before logging in." });
  }

  const valid = await bcrypt.compare(password, student.password);
  if (!valid) {
    return res.status(400).json({ msg: "Invalid credentials" });
  }

  const token = jwt.sign({ id: student._id }, "secretKey", { expiresIn: "1h" });

  res.json({ msg: "Login successful", token });
});

app.get("/", (req, res) => {
  res.send("Backend is working ✅");
});

// --- Start Server ---
app.listen(5000, () => console.log("Backend running on http://localhost:5000"));