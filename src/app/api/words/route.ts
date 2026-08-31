import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Word from '@/models/Word';

export async function GET(request: NextRequest) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const folderId = searchParams.get('folderId');
    const mode = searchParams.get('mode');
    const query: Record<string, unknown> = {};
    if (folderId) query.folderId = folderId;
    if (mode === 'incorrect') query.isIncorrect = true;
    const words = await Word.find(query).sort({ createdAt: -1 });
    return NextResponse.json(words);
  } catch { return NextResponse.json({ error: 'Failed to fetch words' }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  await dbConnect();
  try {
    const body = await request.json();
    const word = await Word.create({
      word: body.word, partOfSpeech: body.partOfSpeech,
      meaning: body.meaning, image: body.image || '',
      examples: body.examples || [], folderId: body.folderId, isIncorrect: false,
    });
    return NextResponse.json(word, { status: 201 });
  } catch { return NextResponse.json({ error: 'Failed to create word' }, { status: 500 }); }
}
