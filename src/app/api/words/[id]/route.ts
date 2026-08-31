import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Word from '@/models/Word';

interface RouteParams { params: Promise<{ id: string }>; }

export async function PUT(request: NextRequest, { params }: RouteParams) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();
    const word = await Word.findByIdAndUpdate(id, {
      word: body.word, partOfSpeech: body.partOfSpeech,
      meaning: body.meaning, image: body.image || '',
      examples: body.examples || [], folderId: body.folderId,
    }, { new: true });
    if (!word) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(word);
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }); }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  await dbConnect();
  try {
    const { id } = await params;
    await Word.findByIdAndDelete(id);
    return NextResponse.json({ message: 'Deleted' });
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }); }
}
