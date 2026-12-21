import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  User,
  Hash,
  Building2,
  GraduationCap,
  Ticket,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { isDuplicateRegistration } from '../services/storage';
import { formatTimestamp } from '../utils/dateUtils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROLL_REGEX = /^[A-Za-z0-9/-]{4,20}$/;

function RegistrationForm({ event, disabled = false, disabledReason = '', onSuccess }) {
  const { createRegistration } = useAppData();

  const [formData, setFormData] = useState({
    studentName: '',
    email: '',
    rollNumber: '',
    department: '',
    yearOfStudy: '1st Year',
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);

  const validate = (data) => {
    const nextErrors = {};

    const name = data.studentName.trim();
    if (!name) {
      nextErrors.studentName = 'Full name is required.';
    } else if (name.length < 2) {
      nextErrors.studentName = 'Please enter at least 2 characters.';
    }

    const email = data.email.trim();
    if (!email) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email)) {
      nextErrors.email = 'Please enter a valid email address (e.g., student@college.edu).';
    }

    const roll = data.rollNumber.trim();
    if (!roll) {
      nextErrors.rollNumber = 'Roll number is required.';
    } else if (!ROLL_REGEX.test(roll)) {
      nextErrors.rollNumber =
        'Use 4–20 alphanumeric characters (e.g., CS2024001).';
    }

    const dept = data.department.trim();
    if (!dept) {
      nextErrors.department = 'Department is required.';
    } else if (dept.length < 2) {
      nextErrors.department = 'Please enter your department name.';
    }

    if (!data.yearOfStudy) {
      nextErrors.yearOfStudy = 'Please select your year of study.';
    }

    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');

    if (disabled) {
      setSubmitError(disabledReason || 'Registration is currently unavailable for this event.');
      return;
    }

    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('Please fix the highlighted fields before submitting.');
      return;
    }

    if (isDuplicateRegistration(event.id, formData.email, formData.rollNumber)) {
      setSubmitError(
        'You are already registered for this event with this email address or roll number.'
      );
      return;
    }

    const result = createRegistration({
      eventId: event.id,
      ...formData,
    });

    if (!result.success) {
      setSubmitError(result.message);
      return;
    }

    setConfirmedReceipt(result.registration);
    setFormData({
      studentName: '',
      email: '',
      rollNumber: '',
      department: '',
      yearOfStudy: '1st Year',
    });
    setErrors({});
    onSuccess?.(result.registration);
  };

  if (confirmedReceipt) {
    return (
      <div className="receipt-card" role="status">
        <div className="receipt-header">
          <div className="receipt-icon">
            <CheckCircle2 size={30} aria-hidden="true" />
          </div>
          <div>
            <h2>Registration Confirmed!</h2>
            <p>Your seat has been reserved and saved to your browser.</p>
          </div>
        </div>

        <div className="receipt-grid">
          <div>
            <span className="receipt-label">Registration ID</span>
            <strong className="receipt-code">{confirmedReceipt.id}</strong>
          </div>
          <div>
            <span className="receipt-label">Event</span>
            <strong>{confirmedReceipt.eventTitle}</strong>
          </div>
          <div>
            <span className="receipt-label">Student Name</span>
            <strong>{confirmedReceipt.studentName}</strong>
          </div>
          <div>
            <span className="receipt-label">Email</span>
            <strong>{confirmedReceipt.email}</strong>
          </div>
          <div>
            <span className="receipt-label">Roll Number</span>
            <strong>{confirmedReceipt.rollNumber}</strong>
          </div>
          <div>
            <span className="receipt-label">Department & Year</span>
            <strong>
              {confirmedReceipt.department} ({confirmedReceipt.yearOfStudy})
            </strong>
          </div>
          <div>
            <span className="receipt-label">Status</span>
            <span className="status-pill status-upcoming">{confirmedReceipt.status}</span>
          </div>
          <div>
            <span className="receipt-label">Registered On</span>
            <strong>{formatTimestamp(confirmedReceipt.registeredAt)}</strong>
          </div>
        </div>

        <div className="receipt-actions">
          <Link to="/my-registrations" className="btn-primary">
            <Ticket size={16} aria-hidden="true" />
            <span>View My Registrations</span>
          </Link>
          <Link to="/events" className="btn-secondary">
            Browse More Events
          </Link>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setConfirmedReceipt(null)}
          >
            Register Another Student
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="styled-form" onSubmit={handleSubmit} noValidate>
      {disabled && (
        <div className="alert alert-warning" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{disabledReason || 'Registration is closed for this event.'}</span>
        </div>
      )}

      {submitError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="form-grid-2">
        <div className="form-group">
          <label htmlFor="studentName">
            <User size={14} aria-hidden="true" />
            <span>Full Name *</span>
          </label>
          <input
            id="studentName"
            type="text"
            name="studentName"
            value={formData.studentName}
            onChange={handleChange}
            placeholder="e.g., Ananya Verma"
            disabled={disabled}
            className={errors.studentName ? 'has-error' : ''}
            aria-invalid={Boolean(errors.studentName)}
            aria-describedby={errors.studentName ? 'err-studentName' : undefined}
          />
          {errors.studentName && (
            <span id="err-studentName" className="field-error">
              {errors.studentName}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="email">
            <Mail size={14} aria-hidden="true" />
            <span>Student Email *</span>
          </label>
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="student@college.edu"
            disabled={disabled}
            className={errors.email ? 'has-error' : ''}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'err-email' : undefined}
          />
          {errors.email && (
            <span id="err-email" className="field-error">
              {errors.email}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="rollNumber">
            <Hash size={14} aria-hidden="true" />
            <span>Roll Number *</span>
          </label>
          <input
            id="rollNumber"
            type="text"
            name="rollNumber"
            value={formData.rollNumber}
            onChange={handleChange}
            placeholder="e.g., CS2024001"
            disabled={disabled}
            className={errors.rollNumber ? 'has-error' : ''}
            aria-invalid={Boolean(errors.rollNumber)}
            aria-describedby={errors.rollNumber ? 'err-rollNumber' : undefined}
          />
          {errors.rollNumber && (
            <span id="err-rollNumber" className="field-error">
              {errors.rollNumber}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="department">
            <Building2 size={14} aria-hidden="true" />
            <span>Department *</span>
          </label>
          <input
            id="department"
            type="text"
            name="department"
            value={formData.department}
            onChange={handleChange}
            placeholder="e.g., Computer Science"
            disabled={disabled}
            className={errors.department ? 'has-error' : ''}
            aria-invalid={Boolean(errors.department)}
            aria-describedby={errors.department ? 'err-department' : undefined}
          />
          {errors.department && (
            <span id="err-department" className="field-error">
              {errors.department}
            </span>
          )}
        </div>
      </div>

      <div className="form-group form-group-half">
        <label htmlFor="yearOfStudy">
          <GraduationCap size={14} aria-hidden="true" />
          <span>Year of Study *</span>
        </label>
        <select
          id="yearOfStudy"
          name="yearOfStudy"
          value={formData.yearOfStudy}
          onChange={handleChange}
          disabled={disabled}
        >
          <option value="1st Year">1st Year</option>
          <option value="2nd Year">2nd Year</option>
          <option value="3rd Year">3rd Year</option>
          <option value="4th Year">4th Year</option>
          <option value="Postgraduate">Postgraduate</option>
        </select>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary btn-lg" disabled={disabled}>
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>Confirm Registration</span>
        </button>
      </div>
    </form>
  );
}

export default RegistrationForm;
