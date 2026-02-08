import { Notification } from '@prisma/client';
import { prisma } from '@/lib/db';

export class NotificationService {
    static async getNotifications(walletAddress: string): Promise<Notification[]> {
        try {
            const user = await prisma.user.findUnique({ where: { walletAddress } });
            if (!user) return [];
            
            return await prisma.notification.findMany({
                where: { userId: user.id },
                orderBy: { createdAt: 'desc' }
            });
        } catch (error) {
            console.error(error);
            return [];
        }
    }

    static async markAsRead(id: string) {
        try {
            await prisma.notification.update({
                where: { id },
                data: { read: true }
            });
        } catch (error) {
            console.error(error);
        }
    }
}
