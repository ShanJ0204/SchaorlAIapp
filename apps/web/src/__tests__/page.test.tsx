import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import HomePage from '../app/page';

// Mock the registration mutation
const mocks = [
  {
    request: {
      query: expect.any(Object), // We'll match any GraphQL query
      variables: {
        input: {
          email: 'test@example.com',
          password: 'password123',
          fullName: 'Test User',
        },
      },
    },
    result: {
      data: {
        register: {
          student: {
            id: '1',
            email: 'test@example.com',
            fullName: 'Test User',
          },
          token: 'mock-jwt-token',
        },
      },
    },
  },
];

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock window.location
delete (window as any).location;
window.location = { href: '' } as any;

describe('HomePage', () => {
  beforeEach(() => {
    localStorageMock.setItem.mockClear();
  });

  it('renders the main heading', () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <HomePage />
      </MockedProvider>
    );

    expect(screen.getByText('Find Your Perfect')).toBeInTheDocument();
    expect(screen.getByText('Scholarship')).toBeInTheDocument();
  });

  it('renders the registration form by default', () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <HomePage />
      </MockedProvider>
    );

    expect(screen.getByText('Get Started Free')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('switches between login and registration forms', () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <HomePage />
      </MockedProvider>
    );

    // Initially shows registration form
    expect(screen.getByText('Get Started Free')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();

    // Click to switch to login
    fireEvent.click(screen.getByText("Already have an account? Sign in"));

    // Now shows login form
    expect(screen.getByText('Sign In')).toBeInTheDocument();
    expect(screen.queryByLabelText('Full Name')).not.toBeInTheDocument();

    // Click to switch back to registration
    fireEvent.click(screen.getByText("Don't have an account? Sign up"));

    // Back to registration form
    expect(screen.getByText('Get Started Free')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
  });

  it('validates form fields', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <HomePage />
      </MockedProvider>
    );

    const submitButton = screen.getByText('Create Account');
    
    // Try to submit empty form
    fireEvent.click(submitButton);

    // Form should not submit (browser validation will handle this)
    expect(localStorageMock.setItem).not.toHaveBeenCalled();
  });

  it('displays features correctly', () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <HomePage />
      </MockedProvider>
    );

    expect(screen.getByText('AI-Powered Matching')).toBeInTheDocument();
    expect(screen.getByText('500+ Scholarships')).toBeInTheDocument();
    expect(screen.getByText('Mobile-First')).toBeInTheDocument();
  });

  it('has proper form validation attributes', () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <HomePage />
      </MockedProvider>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');

    expect(emailInput).toHaveAttribute('type', 'email');
    expect(emailInput).toHaveAttribute('required');
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(passwordInput).toHaveAttribute('required');
    expect(passwordInput).toHaveAttribute('minLength', '8');
  });
});