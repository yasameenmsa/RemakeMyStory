import mongoose, { Schema, Document } from 'mongoose';

export interface IStory extends Document {
    originalText: string;
    reshapedText: string;
    language: 'ar' | 'en';
    createdAt: Date;
}

const StorySchema = new Schema<IStory>({
    originalText: {
        type: String,
        required: true,
    },
    reshapedText: {
        type: String,
        required: true,
    },
    language: {
        type: String,
        enum: ['ar', 'en'],
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.Story || mongoose.model<IStory>('Story', StorySchema);
