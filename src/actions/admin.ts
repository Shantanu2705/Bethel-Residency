'use server'

import { adminDb } from '@/lib/firebase/admin';
import { getAdminSession } from '@/lib/auth/admin-session';

export async function updateBookingStatus(
  id: string,
  status: 'pending' | 'confirmed' | 'cancelled'
) {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: 'Unauthorized: admin access required.' };
  }

  try {
    await adminDb.collection('bookings').doc(id).update({
      status,
      updatedAt: new Date().toISOString(),
      updatedBy: session.email,
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating booking status:', error);
    return { success: false, error: 'Failed to update booking status' };
  }
}

export async function deleteBooking(id: string) {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: 'Unauthorized: admin access required.' };
  }

  try {
    await adminDb.collection('bookings').doc(id).delete();
    return { success: true };
  } catch (error) {
    console.error('Error deleting booking:', error);
    return { success: false, error: 'Failed to delete booking' };
  }
}
