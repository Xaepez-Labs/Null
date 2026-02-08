'use server';

import { NotificationService } from '@/lib/services/notificationService';
import { revalidatePath } from 'next/cache';

export async function getNotificationsAction(walletAddress: string) {
    const data = await NotificationService.getNotifications(walletAddress);
    return { success: true, data };
}

export async function markNotificationReadAction(id: string) {
    await NotificationService.markAsRead(id);
    revalidatePath('/'); // Revalidate everywhere the bell might be
}
