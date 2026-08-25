export interface Category { id: number; name: string; slug: string; description?: string; order: number; status: string; }
export interface Program { id: number; categoryId: number; name: string; slug: string; description?: string; order: number; status: string; }
export interface Subject {
  id: number; programId: number; categoryId: number; name: string; slug: string;
  shortDescription?: string; description?: string; instructor?: string; coverImage?: string;
  icon?: string; difficulty?: string; learningObjectives?: string[]; featured: boolean;
  published: boolean; order: number; isDemo?: boolean;
  units?: (Unit & { topics: Topic[] })[];
}
export interface Unit { id: number; subjectId: number; name: string; unitNumber: number; description?: string; published: boolean; order: number; }
export interface Topic { id: number; unitId: number; name: string; slug: string; shortDescription?: string; published: boolean; order: number; youtubeVideoId?: string; }
export interface Subtopic { id: number; topicId: number; name: string; slug: string; published: boolean; order: number; }

export interface LessonBlock { id: number; lessonId: number; type: string; order: number; data: Record<string, any>; }
export interface Lesson {
  id: number; subjectId: number; unitId?: number; topicId?: number; subtopicId?: number;
  title: string; slug: string; shortDescription?: string; contentType: string;
  difficulty?: string; readingTime?: number; author?: string; status: string;
  visibility: string; featured: boolean; youtubeVideoId?: string; isDemo?: boolean; revisionTag?: string; order?: number;
  blocks?: LessonBlock[]; subject?: Subject;
}

export interface QuizOption { id: number; questionId: number; text: string; isCorrect?: boolean; order: number; }
export interface QuizQuestion { id: number; quizId: number; question: string; type: string; explanation?: string; marks: number; options: QuizOption[]; }
export interface Quiz { id: number; lessonId?: number; subjectId: number; title: string; description?: string; questions?: QuizQuestion[]; }

export interface YouTubeVideo { id: number; url: string; videoId: string; title: string; description?: string; thumbnail?: string; subjectId?: number; featured: boolean; published: boolean; }

export interface FounderProfile {
  id: number; name: string; title: string; shortBio?: string; longBio?: string;
  qualifications: string[]; photo?: string; email?: string; phone?: string; whatsapp?: string;
  socialLinks?: Record<string, string>; visible: boolean;
}

export interface SiteSettings {
  site_name: string; parent_brand: string; parent_brand_tagline: string; youtube_channel_url: string;
  hero_headline: string; hero_subtext: string; contact_email: string; contact_phone: string;
  whatsapp_number: string; whatsapp_default_message: string; chatbot_enabled: boolean; captcha_enabled?: boolean;
  chatbot_name: string; chatbot_greeting: string; [key: string]: unknown;
}

export interface Enquiry { id: number; name: string; email: string; phone?: string; whatsapp?: string; personType?: string; subjectOfInterest?: string; message: string; status: string; internalNotes?: string; createdAt: string; }
export interface Subscriber { id: number; name?: string; email: string; phone?: string; interestedSubject?: string; status: string; createdAt: string; }
export interface ContentGap { id: number; question: string; count: number; status: string; lastAskedAt: string; }
