// Mock profile service for pure frontend application
import { UserProfile } from '../types'

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Return mock user profile
  return {
    id: userId,
    name: 'John Doe',
    email: 'user@example.com',
    phone: '+91 9876543210',
    address: '123 Main Street, Apartment 4B',
    city: 'Chennai',
    state: 'Tamil Nadu',
    postal_code: '600001',
    country: 'India',
    role: 'user'
  };
};

export const updateUserProfile = async (userId: string, profile: Partial<UserProfile>): Promise<void> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Mock successful update
  console.log('Profile updated successfully:', profile);
};