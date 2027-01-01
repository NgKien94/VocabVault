import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Folder from '@/models/Folder';
import Word from '@/models/Word';

export async function GET() {
  await dbConnect();
  try {
    const [folders, counts] = await Promise.all([
      Folder.find({}).sort({ createdAt: -1 }).lean(),
      Word.aggregate<{ _id: unknown; wordCount: number; incorrectCount: number }>([
        {
          $group: {
            _id: '$folderId',
            wordCount: { $sum: 1 },
            incorrectCount: { $sum: { $cond: ['$isIncorrect', 1, 0] } },
          },
        },
      ]),
    ]);
    const countsByFolder = new Map(counts.map(c => [String(c._id), c]));
    return NextResponse.json(folders.map(folder => {
      const count = countsByFolder.get(String(folder._id));
      return { ...folder, wordCount: count?.wordCount ?? 0, incorrectCount: count?.incorrectCount ?? 0 };
    }));
  } catch { return NextResponse.json({ error: 'Failed to fetch folders' }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  await dbConnect();
  try {
    const body = await request.json();
    const folder = await Folder.create({ name: body.name });
    return NextResponse.json(folder, { status: 201 });
  } catch { return NextResponse.json({ error: 'Failed to create folder' }, { status: 500 }); }
}
