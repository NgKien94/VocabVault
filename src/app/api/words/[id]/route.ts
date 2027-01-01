import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { errorResponse } from '@/lib/apiError';
import Word from '@/models/Word';
import Folder from '@/models/Folder';

interface RouteParams { params: Promise<{ id: string }>; }

export async function PUT(request: NextRequest, { params }: RouteParams) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();
    if (!(await Folder.exists({ _id: body.folderId }))) {
      return NextResponse.json({ error: 'Folder not found' }, { status: 400 });
    }
    const word = await Word.findByIdAndUpdate(id, {
      word: body.word, partOfSpeech: body.partOfSpeech,
      meaning: body.meaning, image: body.image || '',
      examples: body.examples || [], folderId: body.folderId,
    }, { new: true, runValidators: true });
    if (!word) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(word);
  } catch (error) { return errorResponse(error, 'Failed'); }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  await dbConnect();
  try {
    const { id } = await params;
    const word = await Word.findByIdAndDelete(id);
    if (!word) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) { return errorResponse(error, 'Failed'); }
}
