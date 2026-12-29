'use client';

import { useState, useContext, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ThemeContext } from '../theme/themeProvider';

// Mirrors ENQUIRY_TOPICS in src/app/api/contact/route.js (the server re-validates).
const ENQUIRY_TOPICS = [
  { value: 'engineering', label: 'Engineering / hiring' },
  { value: 'literary', label: 'Literary / publishing' },
  { value: 'film', label: 'Film / screenplay' },
  { value: 'general', label: 'Something else' },
];

const ContactForm = ({ isOpen, onClose }) => {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const nameInputRef = useRef(null);
  const dialogRef = useRef(null);
  const previousActiveElementRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    // Save previously focused element to restore when closing
    previousActiveElementRef.current = document.activeElement;

    // Prevent background scrolling while modal is open
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the first input on open
    const focusTimer = setTimeout(() => {
      nameInputRef.current?.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      // Keyboard focus trap
      if (e.key === 'Tab') {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const focusableElements = dialog.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement || !dialog.contains(document.activeElement)) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement || !dialog.contains(document.activeElement)) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      // Restore focus to opener element
      if (previousActiveElementRef.current && typeof previousActiveElementRef.current.focus === 'function') {
        previousActiveElementRef.current.focus();
      }
    };
  }, [isOpen, onClose]);
  
  const [formData, setFormData] = useState({
    topic: 'general',
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  
  const validate = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    else if (formData.name.length > 100) newErrors.name = 'Name must be under 100 characters';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    else if (formData.subject.length > 200) newErrors.subject = 'Subject must be under 200 characters';
    if (!formData.message.trim()) newErrors.message = 'Message is required';
    else if (formData.message.length > 5000) newErrors.message = 'Message must be under 5000 characters';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setIsSubmitting(true);
    setSubmitStatus(null);
    
    try {
      // Replace with your actual API endpoint
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        setSubmitStatus('success');
        // Reset form
        setFormData({
          topic: 'general',
          name: '',
          email: '',
          subject: '',
          message: ''
        });
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 backdrop-blur-sm bg-black/30"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div 
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        className="relative w-full max-w-md p-6 rounded-xl shadow-xl transition-all duration-300 transform modern-card animate-fade-in-up"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full transition-all duration-200 hover:bg-tertiary text-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
          aria-label="Close contact form"
        >
          <X className="h-5 w-5" />
        </button>
        
        <h2 id="contact-modal-title" className="text-2xl font-semibold mb-6 text-primary">
          Get in Touch
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset>
            <legend className="block text-sm font-medium mb-2 text-secondary">What is this about?</legend>
            <div className="grid grid-cols-2 gap-2">
              {ENQUIRY_TOPICS.map((t) => (
                <label
                  key={t.value}
                  className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-primary ${
                    formData.topic === t.value ? 'border-[var(--text-primary)] bg-tertiary font-medium' : 'border-border-color'
                  }`}
                >
                  <input
                    type="radio"
                    name="topic"
                    value={t.value}
                    checked={formData.topic === t.value}
                    onChange={handleChange}
                    className="accent-current"
                  />
                  {t.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium mb-1 text-secondary"
            >
              Name
            </label>
            <input
              ref={nameInputRef}
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`modern-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary ${errors.name ? 'border-error' : ''}`}
              placeholder="Your name"
              autoComplete="name"
              maxLength={100}
            />
            {errors.name && <p className="mt-1 text-sm text-error">{errors.name}</p>}
          </div>
          
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium mb-1 text-secondary"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`modern-input ${errors.email ? 'border-error' : ''}`}
              placeholder="your.email@example.com"
              autoComplete="email"
              spellCheck={false}
            />
            {errors.email && <p className="mt-1 text-sm text-error">{errors.email}</p>}
          </div>
          
          <div>
            <label
              htmlFor="subject"
              className="block text-sm font-medium mb-1 text-secondary"
            >
              Subject
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className={`modern-input ${errors.subject ? 'border-error' : ''}`}
              placeholder="What is this regarding?"
              maxLength={200}
            />
            {errors.subject && <p className="mt-1 text-sm text-error">{errors.subject}</p>}
          </div>
          
          <div>
            <label
              htmlFor="message"
              className="block text-sm font-medium mb-1 text-secondary"
            >
              Message
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows="4"
              className={`modern-input resize-vertical ${errors.message ? 'border-error' : ''}`}
              placeholder="Your message here..."
              maxLength={5000}
            />
            {errors.message && <p className="mt-1 text-sm text-error">{errors.message}</p>}
          </div>
          
          <button
            type="submit"
            disabled={isSubmitting}
            className="modern-btn w-full disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </button>
          
          {submitStatus === 'success' && (
            <div className="mt-4 p-3 bg-success/10 text-success rounded-xl border border-success/20">
              Thank you! Your message has been sent successfully.
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="mt-4 p-3 bg-error/10 text-error rounded-xl border border-error/20">
              Oops! Something went wrong. Please try again later.
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ContactForm;