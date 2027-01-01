import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { errorResponse } from '@/lib/apiError';
import Word from '@/models/Word';
import Folder from '@/models/Folder';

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
  } catch (error) { return errorResponse(error, 'Failed to fetch words'); }
}

export async function POST(request: NextRequest) {
  await dbConnect();
  try {
    const body = await request.json();
    if (!(await Folder.exists({ _id: body.folderId }))) {
      return NextResponse.json({ error: 'Folder not found' }, { status: 400 });
    }
    const word = await Word.create({
      word: body.word, partOfSpeech: body.partOfSpeech,
      meaning: body.meaning, image: body.image || '',
      examples: body.examples || [], folderId: body.folderId, isIncorrect: false,
    });
    return NextResponse.json(word, { status: 201 });
  } catch (error) { return errorResponse(error, 'Failed to create word'); }
}
