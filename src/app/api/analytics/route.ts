import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getFullAnalytics } from '@/lib/analytics';

export async function GET(request: NextRequest) {
  try {
    const payload = requireAuth(request.headers.get('authorization'));
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || payload.userId;

    // Non-admin users can only view their own analytics
    if (userId !== payload.userId && payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const analytics = getFullAnalytics(userId);
    return NextResponse.json({ success: true, data: analytics });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    return NextResponse.json({ success: false, error: message }, { status: 401 });
  }
}
