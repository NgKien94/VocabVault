import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { errorResponse } from '@/lib/apiError';
import Word from '@/models/Word';

interface RouteParams { params: Promise<{ id: string }>; }

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();
    const word = await Word.findByIdAndUpdate(id, { isIncorrect: body.isIncorrect }, { new: true, runValidators: true });
    if (!word) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(word);
  } catch (error) { return errorResponse(error, 'Failed'); }
}
