import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

const AppointmentsPage = () => {
  const [activeTab, setActiveTab] = useState("departments");
  const [searchMode, setSearchMode] = useState("department");
  const [searchQuery, setSearchQuery] = useState("");
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch all departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/Apdepartments");
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        if (data.success) {
          const transformed = data.data.map((dept) => ({
            id: dept.dept_id,
            name: dept.dept_name,
            doctors: dept.doctor_count,
          }));
          setDepartments(transformed);
        } else {
          setDepartments([]);
          setError(data.message || "Failed to load departments");
        }
      } catch (error) {
        console.error("Failed to fetch departments:", error);
        setDepartments([]);
        setError("Unable to fetch departments. Please try again later.");
      }
    };

    if (searchMode === "department") {
      fetchDepartments();
    }
  }, [searchMode]);

  // Fetch all doctors when searchMode is "doctor"
  useEffect(() => {
    const fetchDoctors = async () => {
      if (searchMode !== "doctor") {
        setDoctors([]);
        setError(null);
        return;
      }

      try {
        setLoadingDoctors(true);
        setError(null);
        const response = await fetch("http://localhost:5000/api/doctors");
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        if (data.success) {
          setDoctors(data.data);
        } else {
          setDoctors([]);
          setError(data.message || "Failed to load doctors");
        }
      } catch (error) {
        console.error("Failed to fetch doctors:", error);
        setDoctors([]);
        setError("Unable to fetch doctors. Please try again later.");
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, [searchMode]);

  // Filter departments or doctors based on searchQuery
  const filteredDepartments = searchQuery
    ? departments.filter((dept) =>
        dept.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : departments;

  const filteredDoctors = searchQuery
    ? doctors.filter(
        (doc) =>
          doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (doc.specialization &&
            doc.specialization
              .toLowerCase()
              .includes(searchQuery.toLowerCase()))
      )
    : doctors;

  const [myAppointments, setMyAppointments] = useState([]);

  const loadMine = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/appointments/mine", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const json = await res.json();
      setMyAppointments(json.data || []);
    } catch (err) {
      console.error("Failed to load appointments:", err);
    }
  };

  useEffect(() => {
    loadMine();
  }, []);

  const cancelAppointment = async (appointmentId) => {
    if (!window.confirm("Cancel this appointment request?")) return;
    const res = await fetch(`http://localhost:5000/api/appointments/${appointmentId}/cancel`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (!res.ok) alert((await res.json()).message || "Could not cancel");
    loadMine();
  };

  const toCard = (a) => ({
    id: a.appointment_id,
    avatar: a.doctor_name.replace(/^Dr\.?\s+/i, "").slice(0, 2).toUpperCase(),
    doctor: a.doctor_name,
    specialty: a.specialization,
    status: a.status === "APPROVED" ? "confirmed" : a.status.replace(/_/g, " ").toLowerCase(),
    date: a.expected_time ? `${a.appointment_date} | ${a.expected_time}` : a.appointment_date,
    location: a.location || "Not set",
    serial: a.serial_number,
    canCancel: a.status === "PENDING",
  });

  const appointments = {
    upcoming: myAppointments.filter((a) => a.is_upcoming === 1).map(toCard),
    past: myAppointments.filter((a) => a.is_upcoming !== 1).map(toCard),
  };

  return (
    <Container>
      <Header>
        <AppointmentsTitle>Appointments</AppointmentsTitle>
      </Header>

      <FixedControls>
        <SearchBarWrapper>
          <SearchInput
            type="text"
            placeholder={
              searchMode === "department"
                ? "🔍 Search departments ..."
                : "🔍 Search doctors ..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </SearchBarWrapper>

        <SearchModeSelector>
          <label>
            <input
              type="radio"
              name="searchMode"
              value="department"
              checked={searchMode === "department"}
              onChange={() => setSearchMode("department")}
            />
            Search by Department
          </label>
          <label style={{ marginLeft: "20px" }}>
            <input
              type="radio"
              name="searchMode"
              value="doctor"
              checked={searchMode === "doctor"}
              onChange={() => setSearchMode("doctor")}
            />
            Search by Doctor
          </label>
        </SearchModeSelector>

        <TabContainer>
          <Tab
            isActive={activeTab === "departments"}
            onClick={() => setActiveTab("departments")}
          >
            Departments
          </Tab>
          <Tab
            isActive={activeTab === "upcoming"}
            onClick={() => setActiveTab("upcoming")}
          >
            Upcoming ({appointments.upcoming.length})
          </Tab>
          <Tab
            isActive={activeTab === "past"}
            onClick={() => setActiveTab("past")}
          >
            Past ({appointments.past.length})
          </Tab>
        </TabContainer>
      </FixedControls>

      <Content>
        {activeTab === "departments" && (
          <CenteredSection>
            <SectionTitle>
              {searchQuery ? "Search Results" : "Available Departments"}
            </SectionTitle>
            {searchMode === "department" ? (
              <>
                {error ? (
                  <p style={{ color: "red" }}>{error}</p>
                ) : filteredDepartments.length > 0 ? (
                  <DepartmentGrid>
                    {filteredDepartments.map((dept) => (
                      <DepartmentCard key={dept.id}>
                        <DepartmentName>{dept.name}</DepartmentName>
                        <DoctorCount>
                          {dept.doctors} doctors available
                        </DoctorCount>
                        <ViewDoctorsButton
                          onClick={() => navigate(`/departments/${dept.id}`)}
                        >
                          View Doctors
                        </ViewDoctorsButton>
                      </DepartmentCard>
                    ))}
                  </DepartmentGrid>
                ) : (
                  <p>No departments found.</p>
                )}
              </>
            ) : (
              <>
                {loadingDoctors ? (
                  <p>Loading doctors...</p>
                ) : error ? (
                  <p style={{ color: "red" }}>{error}</p>
                ) : filteredDoctors.length > 0 ? (
                  <DepartmentGrid>
                    {filteredDoctors.map((doc) => (
                      <DepartmentCard key={doc.doctor_id}>
                        <DepartmentName>{doc.name}</DepartmentName>
                        <DoctorCount>
                          {doc.specialization || doc.dept_name}
                          {doc.dept_name && ` (${doc.dept_name})`}
                        </DoctorCount>
                        <ViewDoctorsButton
                          onClick={() => navigate(`/doctors/${doc.doctor_id}`)}
                        >
                          View Profile
                        </ViewDoctorsButton>
                      </DepartmentCard>
                    ))}
                  </DepartmentGrid>
                ) : (
                  <p>No doctors found.</p>
                )}
              </>
            )}
          </CenteredSection>
        )}

        {activeTab === "upcoming" && (
          <AppointmentsSection>
            {appointments.upcoming.length === 0 && <p>No upcoming appointments.</p>}
            {appointments.upcoming.map((appt) => (
              <HorizontalAppointmentCard key={appt.id}>
                <DoctorColumn>
                  <Avatar>{appt.avatar}</Avatar>
                  <div>
                    <DoctorName>{appt.doctor}</DoctorName>
                    <Specialty>{appt.specialty}</Specialty>
                  </div>
                </DoctorColumn>

                <StatusColumn status={appt.status}>{appt.status}</StatusColumn>

                <DetailsColumn>
                  <DetailItem>
                    <DetailLabel>Date:</DetailLabel>
                    <DetailValue>{appt.date}</DetailValue>
                  </DetailItem>
                  <DetailItem>
                    <DetailLabel>Location:</DetailLabel>
                    <DetailValue>{appt.location}</DetailValue>
                  </DetailItem>
                </DetailsColumn>

                <ActionsColumn>
                  {appt.serial && <DetailLabel>Serial {appt.serial}</DetailLabel>}
                  {appt.canCancel && (
                    <ActionButton danger onClick={() => cancelAppointment(appt.id)}>
                      Cancel
                    </ActionButton>
                  )}
                </ActionsColumn>
              </HorizontalAppointmentCard>
            ))}
          </AppointmentsSection>
        )}

        {activeTab === "past" && (
          <AppointmentsSection>
            {appointments.past.length === 0 && <p>No past appointments.</p>}
            {appointments.past.map((appt) => (
              <HorizontalAppointmentCard key={appt.id}>
                <DoctorColumn>
                  <Avatar>{appt.avatar}</Avatar>
                  <div>
                    <DoctorName>{appt.doctor}</DoctorName>
                    <Specialty>{appt.specialty}</Specialty>
                  </div>
                </DoctorColumn>

                <StatusColumn status={appt.status}>{appt.status}</StatusColumn>

                <DetailsColumn>
                  <DetailItem>
                    <DetailLabel>Date:</DetailLabel>
                    <DetailValue>{appt.date}</DetailValue>
                  </DetailItem>
                </DetailsColumn>

                <ActionsColumn />
              </HorizontalAppointmentCard>
            ))}
          </AppointmentsSection>
        )}
      </Content>
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  font-family: "Segoe UI", sans-serif;
`;

const Header = styled.div`
  padding: 20px 0;
  border-bottom: 1px solid #eee;
  margin-bottom: 0;
  background-color: #3498db;
  color: white;
  position: fixed;
  top: 44px; /* below the site navbar */
  left: 0;
  right: 0;
  z-index: 950;
`;

const AppointmentsTitle = styled.h1`
  font-size: 28px;
  margin: 0 20px;
  color: white;
`;

const FixedControls = styled.div`
  position: fixed;
  top: 124px;
  left: 0;
  right: 0;
  background: white;
  z-index: 900;
  padding: 10px 20px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-wrap: wrap; /* Allow wrapping if needed */
  align-items: center;
  gap: 20px; /* Consistent spacing */
`;

const SearchBarWrapper = styled.div`
  flex: 1 1 auto; /* Grow to fill available space */
  min-width: 300px; /* Ensure a minimum width */
`;

const SearchModeSelector = styled.div`
  flex: 0 0 auto; /* Do not grow or shrink */
  color: #555;
  font-size: 14px;
`;

const SearchInput = styled.input`
  width: 100%; /* Fill the wrapper */
  padding: 10px 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
`;

const TabContainer = styled.div`
  flex: 0 0 auto; /* Do not grow or shrink */
  display: flex;
  align-items: center;
  gap: 20px;
`;

const Tab = styled.button`
  padding: 10px 20px;
  background: none;
  border: none;
  border-bottom: 3px solid
    ${(props) => (props.isActive ? "#3498db" : "transparent")};
  color: ${(props) => (props.isActive ? "#3498db" : "#666")};
  font-weight: ${(props) => (props.isActive ? "600" : "500")};
  cursor: pointer;
`;

const Content = styled.div`
  padding-top: 190px;
  padding-bottom: 40px;
`;

const CenteredSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  margin-bottom: 30px;
  color: #2c3e50;
`;

const DepartmentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  width: 100%;
  max-width: 800px;
`;

const DepartmentCard = styled.div`
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  text-align: center;
`;

const DepartmentName = styled.h3`
  font-size: 18px;
  margin: 0 0 10px 0;
  color: #2c3e50;
`;

const DoctorCount = styled.p`
  color: #7f8c8d;
  margin: 0 0 20px 0;
`;

const ViewDoctorsButton = styled.button`
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 20px;
  cursor: pointer;
  width: 100%;
  transition: background 0.2s;

  &:hover {
    background: #2c5282;
  }
`;

const AppointmentsSection = styled.div`
  max-width: 1000px;
  margin: 0;
`;

const HorizontalAppointmentCard = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 2fr 1.5fr;
  gap: 20px;
  align-items: center;
  background: white;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 15px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
`;

const DoctorColumn = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;

const Avatar = styled.div`
  width: 50px;
  height: 50px;
  background: #3498db;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
`;

const DoctorName = styled.h3`
  margin: 0;
  font-size: 16px;
`;

const Specialty = styled.p`
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
`;

const StatusColumn = styled.div`
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  background: ${(props) =>
    props.status === "confirmed"
      ? "#d4edda"
      : props.status === "pending"
      ? "#fff3cd"
      : "#e2e3e5"};
  color: ${(props) =>
    props.status === "confirmed"
      ? "#155724"
      : props.status === "pending"
      ? "#856404"
      : "#383d41"};
`;

const DetailsColumn = styled.div``;

const DetailItem = styled.div`
  display: flex;
  margin-bottom: 5px;
`;

const DetailLabel = styled.span`
  font-weight: 500;
  margin-right: 8px;
  color: #7f8c8d;
`;

const DetailValue = styled.span`
  color: #2c3e50;
`;

const ActionsColumn = styled.div`
  display: flex;
  gap: 10px;
`;

const ActionButton = styled.button`
  padding: 8px 12px;
  border: 1px solid ${(props) => (props.danger ? "#e74c3c" : "#3498db")};
  background: white;
  color: ${(props) => (props.danger ? "#e74c3c" : "#3498db")};
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;

  &:hover {
    background: ${(props) => (props.danger ? "#fdedec" : "#f0f8ff")};
  }
`;

export default AppointmentsPage;
