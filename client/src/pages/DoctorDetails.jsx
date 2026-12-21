import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const DoctorDetailsPage = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [availability, setAvailability] = useState([]);
  const navigate = useNavigate();


  useEffect(() => {
    const fetchDoctorDetails = async () => {
      try {
        setLoading(true);


        const doctorRes = await fetch(`http://localhost:5000/api/doctor/${id}`);
        const doctorData = await doctorRes.json();

        if (!doctorData.success) {
          throw new Error("Doctor not found");
        }

        setDoctor(doctorData.data);


        const scheduleRes = await fetch(
          `http://localhost:5000/api/doctor/${id}/schedule`
        );
        const scheduleData = await scheduleRes.json();

        if (scheduleData.success) {
          setSchedule(scheduleData.data);
        }

        
        generateAvailability(scheduleData.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorDetails();
  }, [id]);

const generateAvailability = (schedule) => {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const today = new Date();
    const availability = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);

      const dayName = days[date.getDay()];
      const daySchedule = schedule.find((s) => s.day_of_week === dayName);

      availability.push({
        date: date,
        dayName: dayName,
        available: !!daySchedule,
        schedule: daySchedule || null,
        formattedDate: formatDate(date),
        dayOfWeek: dayName,
      });
    }

    setAvailability(availability);
  };

  const handleBookClick = (day) => {
 
  navigate("/book-appointment", {
    state: {
      doctorId: doctor.doctor_id,
      doctorName: doctor.name,
      date: day.date,
      schedule: day.schedule,
    },
  });
};


  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) return <Loading>Loading doctor details...</Loading>;
  if (error) return <Error>Error: {error}</Error>;
  if (!doctor) return <div>Doctor not found</div>;

  return (
    <Container>
      <DoctorHeader>
        {/* <DoctorImage src="/default-doctor.png" alt={doctor.name} /> */}
        <DoctorImage
  src={
    doctor?.sex === "Female"
      ? "https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=400&q=80"
      : "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=400&q=80"
  }
  alt={doctor?.name}
/>

        <DoctorInfo>
          <DoctorName>{doctor.name}</DoctorName>
          <Specialization>{doctor.specialization}</Specialization>
          <Department>{doctor.dept_name}</Department>

          <DoctorDetails>
            <DetailItem>
              <span>Rating:</span> {doctor.rating || "N/A"}
            </DetailItem>
            <DetailItem>
              <span>Consultation Fee:</span> ${doctor.consultation_rate}
            </DetailItem>
            <DetailItem>
              <span>Contact:</span> {doctor.phone_no}
            </DetailItem>
          </DoctorDetails>
        </DoctorInfo>
      </DoctorHeader>

      <AvailabilitySection>
        <SectionTitle>Availability (Next 7 Days)</SectionTitle>

        <AvailabilityGrid>
          {availability.map((day, index) => (
            <DayCard key={index} $available={day.available}>
              <DayHeader>
                <DayName>{day.dayName}</DayName>
                <DayDate>{day.formattedDate}</DayDate>
              </DayHeader>

              {day.available ? (
                <>
                  <TimeSlot>
                    {day.schedule.start_time} - {day.schedule.end_time}
                  </TimeSlot>
                  {/* <BookButton>Book Appointment</BookButton> */}
                  <BookButton onClick={() => handleBookClick(day)}>Book Appointment</BookButton>

                </>
              ) : (
                <NotAvailable>Not Available</NotAvailable>
              )}
            </DayCard>
          ))}
        </AvailabilityGrid>
      </AvailabilitySection>
    </Container>
  );
};


const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const DoctorHeader = styled.div`
  display: flex;
  gap: 30px;
  margin-bottom: 40px;
  align-items: center;
`;

const DoctorImage = styled.img`
  width: 200px;
  height: 200px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #3498db;
`;

const DoctorInfo = styled.div`
  flex: 1;
`;

const DoctorName = styled.h1`
  font-size: 32px;
  margin-bottom: 5px;
  color: #2c3e50;
`;

const Specialization = styled.h2`
  font-size: 20px;
  color: #3498db;
  margin-bottom: 5px;
`;

const Department = styled.p`
  color: #7f8c8d;
  margin-bottom: 20px;
`;

const DoctorDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
`;

const DetailItem = styled.div`
  span {
    font-weight: bold;
    color: #2c3e50;
  }
`;

const AvailabilitySection = styled.section`
  margin-top: 40px;
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  margin-bottom: 20px;
  color: #2c3e50;
  border-bottom: 2px solid #3498db;
  padding-bottom: 10px;
`;

const AvailabilityGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
`;

const DayCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${(props) => (props.$available ? "#2ecc71" : "#e74c3c")};
`;

const DayHeader = styled.div`
  margin-bottom: 15px;
`;

const DayName = styled.h3`
  font-size: 18px;
  margin: 0;
  color: #2c3e50;
`;

const DayDate = styled.p`
  color: #7f8c8d;
  margin: 5px 0 0 0;
`;

const TimeSlot = styled.p`
  color: #27ae60;
  font-weight: bold;
  margin: 10px 0;
`;

const NotAvailable = styled.p`
  color: #e74c3c;
  font-weight: bold;
`;

const BookButton = styled.button`
  background: #3498db;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 8px 15px;
  cursor: pointer;
  font-size: 14px;
  margin-top: 10px;
  transition: background 0.2s;

  &:hover {
    background: #2980b9;
  }
`;

const Loading = styled.div`
  text-align: center;
  padding: 40px;
  font-size: 18px;
`;

const Error = styled.div`
  text-align: center;
  padding: 40px;
  font-size: 18px;
  color: #e74c3c;
`;

export default DoctorDetailsPage;
