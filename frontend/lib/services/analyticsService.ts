import { prisma } from '@/lib/db';

export class AnalyticsService {
    
    static async getProtocolStats() {
        try {
            const totalExperiments = await prisma.experiment.count();
            const totalNullResults = await prisma.experiment.count({
                where: { resultPositive: false } // Assuming negative results map to false
            });
            const totalUsers = await prisma.user.count();
            const totalReviews = await prisma.review.count();
            
            return {
                totalExperiments,
                totalNullResults,
                totalUsers,
                totalReviews,
                nullResultRate: totalExperiments > 0 ? (totalNullResults / totalExperiments) * 100 : 0
            };
        } catch (error) {
            console.error("Error fetching protocol stats:", error);
            return null;
        }
    }

    static async getDailyActivity() {
        // Simplified: Fetch counts for the last 7 days
        // In SQL this would be a GROUP BY date, here we simulate with raw query or JS processing
        // Since we are using SQLite via Prisma, we can do a raw query or just fetch recent items.
        // Let's fetch recent items for simplicity in this prototype environment.
        try {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            
            const recentExps = await prisma.experiment.findMany({
                where: { createdAt: { gte: sevenDaysAgo } },
                select: { createdAt: true }
            });

            // Group by Day
            const activity = new Map<string, number>();
            for (let i = 0; i < 7; i++) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                activity.set(d.toISOString().split('T')[0], 0);
            }

            recentExps.forEach(e => {
                const day = e.createdAt.toISOString().split('T')[0];
                if (activity.has(day)) {
                    activity.set(day, (activity.get(day) || 0) + 1);
                }
            });

            return Array.from(activity.entries()).map(([date, count]) => ({ date, count })).reverse();
        } catch (error) {
            console.error("Error fetching daily activity:", error);
            return [];
        }
    }
}
