import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Story from '@/models/Story';
import { SYSTEM_PROMPTS, Language } from '@/lib/prompts';

export async function POST(req: Request) {
    try {
        const { story, language = 'en' } = await req.json() as { story: string; language: Language };

        if (!story || typeof story !== 'string') {
            return NextResponse.json(
                { error: 'Story is required and must be a string' },
                { status: 400 }
            );
        }

        const validLanguages: Language[] = ['ar', 'en'];
        if (!validLanguages.includes(language)) {
            return NextResponse.json(
                { error: 'Language must be "ar" or "en"' },
                { status: 400 }
            );
        }

        // Call DeepSeek API
        const response = await fetch('https://api.deepseek.com/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPTS[language] },
                    { role: 'user', content: story },
                ],
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('DeepSeek API error:', errorData);
            return NextResponse.json(
                { error: 'Failed to process story. Please try again.' },
                { status: 500 }
            );
        }

        const data = await response.json();
        const reshapedText = data.choices?.[0]?.message?.content;

        if (!reshapedText) {
            return NextResponse.json(
                { error: 'No response generated. Please try again.' },
                { status: 500 }
            );
        }

        // Save to MongoDB (optional - don't fail if DB is unavailable)
        try {
            await connectDB();
            await Story.create({
                originalText: story,
                reshapedText,
                language,
            });
        } catch (dbError) {
            console.error('Database save error (non-critical):', dbError);
            // Continue even if DB fails - the response is still valid
        }

        return NextResponse.json({ reshapedText });
    } catch (error) {
        console.error('Reframe API error:', error);
        return NextResponse.json(
            { error: 'An unexpected error occurred. Please try again.' },
            { status: 500 }
        );
    }
}
