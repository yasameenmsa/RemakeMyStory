import type { Metadata } from 'next';
import { Inter, Noto_Kufi_Arabic } from 'next/font/google';
import './globals.css';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
});

const notoKufiArabic = Noto_Kufi_Arabic({
    subsets: ['arabic'],
    variable: '--font-noto-kufi',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'StoryShift | أعد صياغة قصتك',
    description: 'Transform your difficult stories into narratives of resilience and hope. Inspired by Allen Klein\'s "You Can\'t Ruin My Day"',
    keywords: ['story reframing', 'resilience', 'mental wellness', 'AI therapy', 'Allen Klein'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={`${inter.variable} ${notoKufiArabic.variable}`}>
            <body className="font-sans antialiased">
                {children}
            </body>
        </html>
    );
}
