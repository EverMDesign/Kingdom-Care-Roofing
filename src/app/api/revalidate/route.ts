import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const token  = request.headers.get('x-revalidate-token');
    const secret = process.env.REVALIDATE_SECRET;

    if (!token || token !== secret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { city, slug, type } = body;

    // WorkPress sends { city, slug } when a project changes and { type: 'settings' }
    // when company details change.
    if (type !== 'settings' && (!city || !slug)) {
      return NextResponse.json({ error: 'Missing city or slug' }, { status: 400 });
    }

    // Refresh the whole site: projects and company details appear on many pages.
    // Each page is rebuilt on its next visit.
    revalidatePath('/', 'layout');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({
      revalidated: true,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[WorkPress] Revalidation error:', err);
    return NextResponse.json({ error: 'Revalidation failed' }, { status: 500 });
  }
}
