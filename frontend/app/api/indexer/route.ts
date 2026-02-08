import { NextRequest, NextResponse } from 'next/server';
import { PollingIndexer } from '@/lib/indexer/PollingIndexer';
import { rateLimit } from '@/lib/security/rateLimit';

export async function POST(req: NextRequest) {
    // Rate Limit (e.g. 5 req / minute per IP)
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    if (!rateLimit(ip, 5, 60 * 1000)) {
        return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    // Basic Auth Check (e.g. Secret Key)
    const authHeader = req.headers.get('x-admin-key');
    if (authHeader !== process.env.ADMIN_SECRET_KEY && process.env.NODE_ENV === 'production') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { rpcUrl } = await req.json();
    
    // Default to a public RPC if not provided (e.g. Anvil or Sepolia)
    // For local dev "http://127.0.0.1:8545"
    const targetRpc = rpcUrl || "http://127.0.0.1:8545";

    const result = await PollingIndexer.syncEvents(targetRpc);
    
    if (result.success) {
        return NextResponse.json({ message: "Indexed successfully", count: result.indexed });
    } else {
        return NextResponse.json({ error: result.error }, { status: 500 });
    }
}
