import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Footer from '../components/footer';

describe('Footer Component', () => {
  it('renders the footer main sections', () => {
    render(<Footer />);
    expect(screen.getByText('Mobile-ity Game Platform')).toBeInTheDocument();
    expect(screen.getByText('Quick Links')).toBeInTheDocument();
    expect(screen.getByText('Contact Us')).toBeInTheDocument();
  });

  it('displays the correct description text', () => {
    render(<Footer />);
    const description = screen.getByText(/Helping players with disabilities find mobile games/i);
    expect(description).toBeInTheDocument();
  });

  it('renders all quick links with correct attributes', () => {
    render(<Footer />);
    
    const links = [
      'About Us',
      'Contact',
      'Privacy Policy',
      'Accessibility Statement'
    ];
    
    links.forEach(linkText => {
      const link = screen.getByText(linkText);
      expect(link).toBeInTheDocument();
      expect(link.closest('a')).toHaveAttribute('href', '#');
    });
  });

  it('displays the correct contact email', () => {
    render(<Footer />);
    expect(screen.getByText(/inquiries@mobile-ity.com/i)).toBeInTheDocument();
  });

  it('displays the current year dynamically in the copyright notice', () => {
    render(<Footer />);
    
    const currentYear = new Date().getFullYear();
    const copyrightRegex = new RegExp(`© ${currentYear} Mobile-ity \\| All Rights Reserved`, 'i');
    expect(screen.getByText(copyrightRegex)).toBeInTheDocument();
  });
});