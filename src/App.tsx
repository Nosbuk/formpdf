import { useState } from "react";
import jsPDF from "jspdf";
import "./App.css";

interface FormData {
  firstName: string;
  secondName: string;
  address: string;
  phoneNumber: string;
}

function App() {
  const [members, setMembers] = useState<FormData[]>([]);
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    secondName: "",
    address: "",
    phoneNumber: "",
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!formData.secondName.trim()) {
      newErrors.secondName = "Second name is required";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!/^[\d\s\-+()]+$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validate()) {
      // Add member to the list
      setMembers((prev) => [...prev, { ...formData }]);
      console.log("Member added:", formData);
      // Reset form for next member
      setFormData({
        firstName: "",
        secondName: "",
        address: "",
        phoneNumber: "",
      });
      setErrors({});
    }
  };

  const handleSubmitAll = () => {
    if (members.length === 0) {
      alert("No members to submit. Please add at least one member first.");
      return;
    }

    // Create new PDF document
    const doc = new jsPDF();

    // Set title
    doc.setFontSize(20);
    doc.text("Member Registration List", 14, 20);

    // Add date
    doc.setFontSize(10);
    const date = new Date().toLocaleDateString();
    doc.text(`Generated on: ${date}`, 14, 30);

    // Add total count
    doc.text(`Total Members: ${members.length}`, 14, 36);

    // Starting Y position for member data
    let yPosition = 50;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 14;
    const lineHeight = 8;

    // Add each member's data
    members.forEach((member, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = 20;
      }

      // Member header
      doc.setFontSize(14);
      doc.text(`Member ${index + 1}`, margin, yPosition);
      yPosition += 10;

      // Member details
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Name:", margin, yPosition);
      doc.setFont("helvetica", "normal");
      doc.text(
        `${member.firstName} ${member.secondName}`,
        margin + 20,
        yPosition
      );
      yPosition += lineHeight;

      doc.setFont("helvetica", "bold");
      doc.text("Address:", margin, yPosition);
      doc.setFont("helvetica", "normal");
      // Split address if too long
      const addressLines = doc.splitTextToSize(member.address, 150);
      doc.text(addressLines, margin + 25, yPosition);
      yPosition += addressLines.length * lineHeight;

      doc.setFont("helvetica", "bold");
      doc.text("Phone:", margin, yPosition);
      doc.setFont("helvetica", "normal");
      doc.text(member.phoneNumber, margin + 20, yPosition);
      yPosition += lineHeight + 5;

      // Add separator line
      if (index < members.length - 1) {
        doc.setLineWidth(0.5);
        doc.line(margin, yPosition, 200 - margin, yPosition);
        yPosition += 5;
      }
    });

    // Save the PDF
    doc.save(`members-list-${date.replace(/\//g, "-")}.pdf`);
  };

  return (
    <div className="app-container">
      <h1>New Member Registration</h1>
      <div className="split-layout">
        {/* Left side - Form */}
        <div className="form-section">
          <div className="form-container">
            <form onSubmit={handleSubmit}>
              <h2>Add New Member</h2>
              <div className="form-group">
                <label htmlFor="firstName">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className={errors.firstName ? "error" : ""}
                />
                {errors.firstName && (
                  <span className="error-message">{errors.firstName}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="secondName">Second Name</label>
                <input
                  type="text"
                  id="secondName"
                  name="secondName"
                  value={formData.secondName}
                  onChange={handleChange}
                  className={errors.secondName ? "error" : ""}
                />
                {errors.secondName && (
                  <span className="error-message">{errors.secondName}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  className={errors.address ? "error" : ""}
                />
                {errors.address && (
                  <span className="error-message">{errors.address}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="phoneNumber">Phone Number</label>
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className={errors.phoneNumber ? "error" : ""}
                />
                {errors.phoneNumber && (
                  <span className="error-message">{errors.phoneNumber}</span>
                )}
              </div>

              <button type="submit" className="submit-button">
                New Member
              </button>
            </form>
          </div>
        </div>

        {/* Right side - Members List */}
        <div className="members-section">
          <div className="members-container">
            <div className="members-header">
              <h2>Added Members ({members.length})</h2>
              {members.length > 0 && (
                <button
                  type="button"
                  onClick={handleSubmitAll}
                  className="submit-all-button"
                >
                  Submit All
                </button>
              )}
            </div>
            {members.length === 0 ? (
              <p className="empty-message">
                No members added yet. Fill out the form to add your first
                member.
              </p>
            ) : (
              <div className="members-list">
                {members.map((member, index) => (
                  <div key={index} className="member-card">
                    <h3>Member {index + 1}</h3>
                    <p>
                      <strong>Name:</strong> {member.firstName}{" "}
                      {member.secondName}
                    </p>
                    <p>
                      <strong>Address:</strong> {member.address}
                    </p>
                    <p>
                      <strong>Phone:</strong> {member.phoneNumber}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
