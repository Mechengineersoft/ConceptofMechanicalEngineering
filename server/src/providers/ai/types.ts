export interface LessonKnowledge {
  lessonId: number;
  title: string;
  url: string;           // public path e.g. /study/mechanical-engineering/btech/thermodynamics/basic-concepts/system
  subjectName: string;
  topicName?: string;
  plainText: string;     // flattened block content used for keyword matching
  youtubeVideoId?: string | null;
}

export interface ChatAskInput {
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
  lessonContextId?: number | null;
  knowledgeBase: LessonKnowledge[];
}

export interface ChatAskResult {
  reply: string;
  sourceLessonId?: number | null;
  sourceLabel?: string | null;
  sourceUrl?: string | null;
  matched: boolean; // false => this was logged as a content gap
}

export interface AIProvider {
  name: string;
  ask(input: ChatAskInput): Promise<ChatAskResult>;
}
