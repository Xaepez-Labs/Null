'use server';

import { prisma } from '@/lib/db';

export async function getBountiesAction() {
    try {
        const bounties = await prisma.bounty.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return { success: true, data: bounties };
    } catch (e) {
        return { success: false, error: "Failed to fetch bounties" };
    }
}
