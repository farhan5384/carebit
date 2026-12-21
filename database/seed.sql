-- CareBit demo data. Run once, after schema.sql, on an empty schema.
-- All accounts and contact details below are made up for local testing.
SET DEFINE OFF

INSERT INTO department (dept_id, dept_name, dept_head, location) VALUES (9000, 'Cardiology', 'Dr. Nafis Rahman', 'Building A, 2nd Floor');
INSERT INTO department (dept_id, dept_name, dept_head, location) VALUES (9001, 'Otolaryngology', 'Dr. Nafisa Rahman', 'Building B, 5nd Floor');
INSERT INTO department (dept_id, dept_name, dept_head, location) VALUES (9002, 'Neurology', 'Dr. Ayesha Siddiqua', 'Building B, 3rd Floor');
INSERT INTO department (dept_id, dept_name, dept_head, location) VALUES (9003, 'Dermatology', 'Dr. Labib Siddiq', 'Building B, 3rd Floor');
INSERT INTO department (dept_id, dept_name, dept_head, location) VALUES (9004, 'Orthopedics', 'Dr. Farhan Sadik', 'Building c, 3rd Floor');
INSERT INTO department (dept_id, dept_name, dept_head, location) VALUES (9005, 'Gastroenterology', 'Dr. farhana Sadik', 'Building c, 3rd Floor');
INSERT INTO department (dept_id, dept_name, dept_head, location) VALUES (9006, 'ENT', 'Dr. Nafisul Rahman', 'Building A, 2nd Floor');
INSERT INTO doctor (doctor_id, dept_id, name, sex, blood_group, rating, consultation_rate, specialization, degrees, email, phone_no, password) VALUES (7002, 9000, 'Dr. Nafis Rahman', 'Male', 'O+', 4.5, 1200, 'Cardiologist', 'MBBS - Dhaka Medical College;FCPS - BCPS', 'doctor7002@example.com', '01700000000', 'Doctor@123');
INSERT INTO doctor (doctor_id, dept_id, name, sex, blood_group, rating, consultation_rate, specialization, degrees, email, phone_no, password) VALUES (7003, 9001, 'Dr. Nafisa Rahman', 'Female', 'B+', 4.6, 1300, 'ENT Specialist', 'MBBS - Dhaka Medical College;FCPS (ENT) - BCPS', 'doctor7003@example.com', '01700000000', 'Doctor@123');
INSERT INTO doctor (doctor_id, dept_id, name, sex, blood_group, rating, consultation_rate, specialization, degrees, email, phone_no, password) VALUES (7004, 9005, 'Dr. Farhana Sadik', 'Female', 'AB+', 4.8, 1500, 'Gastroenterologist', 'MBBS - Rajshahi Medical College;MD (Gastroenterology) - BSMMU', 'doctor7004@example.com', '01700000000', 'Doctor@123');
INSERT INTO doctor (doctor_id, dept_id, name, sex, blood_group, rating, consultation_rate, specialization, degrees, email, phone_no, password) VALUES (7005, 9004, 'Dr. Farhan Sadik', 'Male', 'B+', 4.0, 1600, 'Orthopedic Surgeon', 'MBBS - Dhaka Medical College;MS (Orthopedics) - BSMMU', 'doctor7005@example.com', '01700000000', 'Doctor@123');
INSERT INTO doctor (doctor_id, dept_id, name, sex, blood_group, rating, consultation_rate, specialization, degrees, email, phone_no, password) VALUES (7006, 9003, 'Dr. Labib Siddiq', 'Male', 'A+', 4.5, 1200, 'Dermatologist', 'MBBS - Chittagong Medical College;FCPS (Dermatology) - BCPS', 'doctor7006@example.com', '01700000000', 'Doctor@123');
INSERT INTO doctor (doctor_id, dept_id, name, sex, blood_group, rating, consultation_rate, specialization, degrees, email, phone_no, password) VALUES (7007, 9002, 'Dr. Ayesha Siddiqua', 'Female', 'O+', 3.7, 1400, 'Neurology Specialist', 'MBBS - Sir Salimullah Medical College;MD (Neurology) - BSMMU', 'doctor7007@example.com', '01700000000', 'Doctor@123');
INSERT INTO doctor (doctor_id, dept_id, name, sex, blood_group, rating, consultation_rate, specialization, degrees, email, phone_no, password) VALUES (7008, 9005, 'Dr. rupa ', 'Female', 'A+', 4.5, 500, 'Gastroenterologist', 'MBBS - Dhaka Medical College;MD (Gastroenterology) - BSMMU', 'doctor7008@example.com', '01700000000', 'Doctor@123');
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7002, 'Sunday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7002, 'Monday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7002, 'Tuesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7002, 'Wednesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7002, 'Thursday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7003, 'Sunday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7003, 'Monday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7003, 'Tuesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7003, 'Wednesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7003, 'Thursday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7004, 'Sunday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7004, 'Monday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7004, 'Tuesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7004, 'Wednesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7004, 'Thursday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7005, 'Sunday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7005, 'Monday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7005, 'Tuesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7005, 'Wednesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7005, 'Thursday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7006, 'Sunday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7006, 'Monday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7006, 'Tuesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7006, 'Wednesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7006, 'Thursday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7007, 'Sunday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 7);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7007, 'Monday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 7);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7007, 'Tuesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 7);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7007, 'Wednesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 7);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7007, 'Thursday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 7);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7008, 'Sunday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7008, 'Monday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7008, 'Tuesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7008, 'Wednesday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7008, 'Thursday', TO_DATE('16:00','HH24:MI'), TO_DATE('20:00','HH24:MI'), 10);
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6401, 'Paracetamol', 'Acetaminophen', 'Retail', 'Tablet', 'ABC Pharma', 81, 5, 'Y', DATE '2028-12-31', 'Pain reliever');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6402, 'Amoxicillin', 'Amoxicillin2', 'Retail', 'Capsule', 'XYZ Pharma', 8, 12.5, 'Y', DATE '2028-12-31', 'Antibiotic');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6403, 'Ibuprofen', 'Ibuprofen', 'Retail', 'Tablet', 'MediCare Ltd', 34, 8.75, 'Y', DATE '2028-12-31', 'Anti-inflammatory');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6404, 'Vitamin B12 Injection', 'Cyanocobalamin', 'Retail', 'Injection', 'HealWell Pharma', 21, 15, 'Y', DATE '2028-12-31', 'For vitamin B12 deficiency');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6405, 'Saline Solution', 'Sodium Chloride', 'Retail', 'Solution', 'CarePlus', 0, 3.5, 'Y', DATE '2028-12-31', 'For rehydration');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6406, 'Insulin Glargine', 'Insulin Glargine', 'Retail', 'Injection', 'DiabetesCare', 0, 45, 'Y', DATE '2028-12-31', 'Long-acting insulin for diabetes');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6411, 'Panadol', 'Paracetamol', 'Retail', 'Tablet', 'XYZ Pharma', 140, 6.5, 'Y', DATE '2028-12-31', 'Fever and pain reducer');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6412, 'Amoxil', 'Amoxicillin', 'Retail', 'Capsule', 'ABC Pharma', 172, 12, 'Y', DATE '2028-12-31', 'Antibiotic for infections');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6413, 'Ventolin', 'Albuterol', 'Retail', 'Inhaler', 'BreatheWell', 162, 25, 'Y', DATE '2028-12-31', 'Asthma relief');
INSERT INTO pharmacy (medicine_id, name, generic_name, bill_type, type_of, company, medicine_count, price, availability, expiry_date, description) VALUES (6414, 'Tylenol', 'Acetaminophen', 'Retail', 'Tablet', 'GoodMeds', 186, 7, 'Y', DATE '2028-12-31', 'Pain and fever reducer');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1803, 'Complete Blood Count (CBC)', 'Blood', 'Pathology', 500, 'Y', 'N', '4.5-11 x10^9/L', 'Measures red and white blood cells, platelets, and hemoglobin levels.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1804, 'Chest X-Ray', 'Imaging', 'Radiology', 1500, 'Y', 'N', 'Normal', 'Radiographic image of chest to check lungs, heart, and chest wall.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1805, 'Electrocardiogram (ECG)', 'Cardiology', 'Cardiology', 800, 'Y', 'N', '60-100 bpm', 'Records electrical activity of the heart.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1806, 'Fasting Blood Sugar', 'Blood', 'Pathology', 400, 'Y', 'Y', '70-110 mg/dL', 'Measures blood glucose after fasting.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1807, 'Ultrasound Abdomen', 'Imaging', 'Radiology', 2000, 'Y', 'N', 'Normal', 'Non-invasive imaging of abdominal organs.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1808, 'Lipid Profile', 'Blood', 'Pathology', 1200, 'Y', 'Y', 'Total cholesterol < 200 mg/dL', 'Measures cholesterol and triglycerides.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1809, 'Liver Function Test (LFT)', 'Blood', 'Pathology', 900, 'Y', 'N', 'Normal enzyme levels', 'Evaluates liver health and function.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1810, 'Renal Function Test (RFT)', 'Blood', 'Pathology', 950, 'Y', 'N', 'Normal creatinine and urea', 'Checks kidney function.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1811, 'Thyroid Profile', 'Blood', 'Pathology', 1100, 'Y', 'N', 'Normal TSH and hormone levels', 'Measures thyroid gland function.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1812, 'COVID-19 PCR Test', 'Microbiology', 'Pathology', 2500, 'Y', 'N', 'Negative', 'Detects active COVID-19 infection.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1813, 'Magnetic Resonance Imaging (MRI)', 'Imaging', 'Radiology', 8000, 'Y', 'N', 'Normal', 'Detailed imaging using magnetic fields.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1814, 'Electroencephalogram (EEG)', 'Neurology', 'Neurology', 3000, 'Y', 'N', 'Normal brain waves', 'Measures electrical activity in the brain.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1815, 'Pap Smear', 'Cytology', 'Pathology', 1800, 'Y', 'N', 'Normal', 'Screening test for cervical cancer.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1816, 'Vitamin D Test', 'Blood', 'Pathology', 700, 'Y', 'N', '20-50 ng/mL', 'Measures vitamin D levels.');
INSERT INTO diagnostic_test_master (test_id, name, test_type, department, cost, availability, required_fasting, normal_range, description) VALUES (1817, 'Chest CT Scan', 'Imaging', 'Radiology', 12000, 'Y', 'N', 'Normal', 'Detailed imaging of chest using CT technology.');

-- Demo doctor (login: demo.doctor@example.com / Doctor@123)
INSERT INTO doctor (doctor_id, dept_id, name, sex, blood_group, rating, consultation_rate, specialization, degrees, email, phone_no, password) VALUES (7001, 9000, 'Dr. Demo Doctor', 'Male', 'O+', 4.5, 800, 'General Cardiology', 'MBBS, FCPS', 'demo.doctor@example.com', '01700000001', 'Doctor@123');
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7001, 'Sunday', TO_DATE('17:00','HH24:MI'), TO_DATE('21:00','HH24:MI'), 20);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7001, 'Monday', TO_DATE('17:00','HH24:MI'), TO_DATE('21:00','HH24:MI'), 20);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7001, 'Tuesday', TO_DATE('17:00','HH24:MI'), TO_DATE('21:00','HH24:MI'), 20);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7001, 'Wednesday', TO_DATE('17:00','HH24:MI'), TO_DATE('21:00','HH24:MI'), 20);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7001, 'Thursday', TO_DATE('17:00','HH24:MI'), TO_DATE('21:00','HH24:MI'), 20);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7001, 'Friday', TO_DATE('17:00','HH24:MI'), TO_DATE('21:00','HH24:MI'), 20);
INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, max_patients_per_day) VALUES (7001, 'Saturday', TO_DATE('17:00','HH24:MI'), TO_DATE('21:00','HH24:MI'), 20);

-- Demo super admin (login: demo.admin@example.com / Admin@123)
INSERT INTO admin (admin_id, name, email, password, role) VALUES (1, 'Demo Admin', 'demo.admin@example.com', 'Admin@123', 'SUPERADMIN');

-- Demo patient (login: demo.patient@example.com / Patient@123)
INSERT INTO patient (patient_id, first_name, last_name, email, password, age, gender, phone, blood_group, address) VALUES (100, 'Demo', 'Patient', 'demo.patient@example.com', 'Patient@123', 25, 'Male', '01700000002', 'B+', 'Dhaka');

COMMIT;
