'use server';

import { AnalyticsService } from '@/lib/services/analyticsService';

export async function getProtocolStatsAction() {
    const data = await AnalyticsService.getProtocolStats();
    if (!data) return { success: false, error: "Failed to fetch stats" };
    return { success: true, data };
}

export async function getDailyActivityAction() {
    const data = await AnalyticsService.getDailyActivity();
    return { success: true, data };
}
