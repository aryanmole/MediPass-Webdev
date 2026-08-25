import mongoose from 'mongoose'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'

import User from '../models/User.js'
import MedicalRecord from '../models/MedicalRecord.js'
import Prescription from '../models/Prescription.js'
import DoctorPatient from '../models/DoctorPatient.js'
import { connectDB } from '../config/db.js'

dotenv.config()

const seedDatabase = async () => {
  try {
    await connectDB()

    console.log('🗑️  Clearing existing test data...')
    await User.deleteMany()
    await MedicalRecord.deleteMany()
    await Prescription.deleteMany()
    await DoctorPatient.deleteMany()

    console.log('🌱 Seeding users...')

    const defaultPassword = 'password123'

    // Create Doctors
    const doctor1 = await User.create({
      name: 'Dr. Sarah Johnson',
      email: 'sarah.johnson@hospital.com',
      password: defaultPassword,
      role: 'doctor',
      phone: '+1 (555) 234-5678',
      specialization: 'Cardiologist',
      licenseNumber: 'MD-98451',
      hospital: 'Metro Heart Institute',
      experienceYears: 12,
      bio: 'Board-certified cardiologist specializing in preventive cardiology and hypertension management.',
      consultationFee: 150,
      availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    })

    const doctor2 = await User.create({
      name: 'Dr. Michael Chen',
      email: 'michael.chen@clinic.com',
      password: defaultPassword,
      role: 'doctor',
      phone: '+1 (555) 345-6789',
      specialization: 'General Physician',
      licenseNumber: 'MD-72314',
      hospital: 'Central Health Clinic',
      experienceYears: 8,
      bio: 'Family medicine physician focusing on comprehensive primary care and chronic disease management.',
      consultationFee: 100,
      availableDays: ['Monday', 'Wednesday', 'Friday'],
    })

    // Create Patients
    const patient1 = await User.create({
      name: 'John Doe',
      email: 'john.doe@email.com',
      password: defaultPassword,
      role: 'patient',
      phone: '+1 (555) 0123',
      dateOfBirth: '1985-03-15',
      gender: 'male',
      bloodGroup: 'O+',
      allergies: ['Penicillin', 'Peanuts'],
      medicalConditions: ['Hypertension', 'Mild Asthma'],
      emergencyContacts: [
        {
          name: 'Jane Doe',
          phone: '+1 (555) 0124',
          relationship: 'Spouse',
        },
        {
          name: 'Robert Doe',
          phone: '+1 (555) 0125',
          relationship: 'Brother',
        },
      ],
    })

    const patient2 = await User.create({
      name: 'Alice Williams',
      email: 'alice.williams@email.com',
      password: defaultPassword,
      role: 'patient',
      phone: '+1 (555) 0199',
      dateOfBirth: '1992-07-22',
      gender: 'female',
      bloodGroup: 'A+',
      allergies: ['Latex', 'Sulfa Drugs'],
      medicalConditions: ['Type 2 Diabetes'],
      emergencyContacts: [
        {
          name: 'David Williams',
          phone: '+1 (555) 0200',
          relationship: 'Husband',
        },
      ],
    })

    console.log('🌱 Linking Doctors & Patients...')
    await DoctorPatient.create([
      {
        doctor: doctor1._id,
        patient: patient1._id,
        firstConsultedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        lastVisit: new Date(),
        notes: 'Follow up on blood pressure regulation.',
      },
      {
        doctor: doctor2._id,
        patient: patient1._id,
        firstConsultedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        lastVisit: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        notes: 'Routine health checkup.',
      },
      {
        doctor: doctor1._id,
        patient: patient2._id,
        firstConsultedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        lastVisit: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
    ])

    console.log('🌱 Creating Medical Records...')
    const record1 = await MedicalRecord.create({
      patient: patient1._id,
      doctor: doctor1._id,
      doctorName: doctor1.name,
      diagnosis: 'Primary Essential Hypertension',
      symptoms: ['Mild headaches', 'Occasional dizziness'],
      clinicalNotes: 'Patient presented with elevated BP 142/90. Recommended dietary sodium reduction and daily cardio exercise.',
      prescription: 'Amlodipine 5mg',
      dosage: '5mg once daily',
      instructions: 'Take every morning with a full glass of water.',
      vitals: {
        bloodPressure: '142/90',
        heartRate: 74,
        temperature: 98.6,
        oxygenLevel: 98,
        weight: 78,
      },
      visitDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    })

    const record2 = await MedicalRecord.create({
      patient: patient1._id,
      doctor: doctor2._id,
      doctorName: doctor2.name,
      diagnosis: 'Routine Annual Physical & Vitamin D Deficiency',
      symptoms: ['Mild seasonal fatigue'],
      clinicalNotes: 'Overall healthy vitals. Serum 25-hydroxyvitamin D slightly low (22 ng/mL). Prescribed supplement.',
      prescription: 'Vitamin D3 (Cholecalciferol) 2000IU',
      dosage: '2000IU daily',
      instructions: 'Take daily with a meal containing fats.',
      vitals: {
        bloodPressure: '128/82',
        heartRate: 68,
        temperature: 98.4,
        oxygenLevel: 99,
        weight: 77.5,
      },
      visitDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    })

    console.log('🌱 Creating Prescriptions...')
    await Prescription.create([
      {
        patient: patient1._id,
        doctor: doctor1._id,
        doctorName: doctor1.name,
        name: 'Amlodipine Besylate',
        dosage: '5mg',
        frequency: '1 tablet once daily',
        duration: '90 days',
        instructions: 'Take in the morning with or without food. Avoid abrupt cessation.',
        refills: 3,
        remainingRefills: 2,
        startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        status: 'active',
        nextDose: 'Tomorrow at 08:00 AM',
        medicalRecord: record1._id,
      },
      {
        patient: patient1._id,
        doctor: doctor2._id,
        doctorName: doctor2.name,
        name: 'Vitamin D3 (Cholecalciferol)',
        dosage: '2000 IU',
        frequency: '1 capsule daily',
        duration: '60 days',
        instructions: 'Take with lunch or dinner.',
        refills: 1,
        remainingRefills: 1,
        startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        status: 'active',
        nextDose: 'Tomorrow at 01:00 PM',
        medicalRecord: record2._id,
      },
    ])

    console.log(`
✅ Database successfully seeded!
-------------------------------------------------------
👥 Sample Logins (Password for all: password123):

🩺 Doctor Logins:
   • Email: sarah.johnson@hospital.com (Cardiologist)
   • Email: michael.chen@clinic.com   (General Physician)

🧑 Patient Logins:
   • Email: john.doe@email.com         (Blood Group O+, Allergies: Penicillin, Peanuts)
   • Email: alice.williams@email.com   (Blood Group A+, Allergies: Latex)
-------------------------------------------------------
`)

    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDatabase()
