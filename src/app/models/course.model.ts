export interface LessonStep { title: string; body: string; highlight: string[]; }
export interface Lesson {
  id: string; slug: string; title: string; tagline: string; level: 'Beginner'|'Intermediate'|'Advanced';
  minutes: number; icon: string; accent: string; concept: string; steps: LessonStep[]; takeaways: string[];
}
export interface QuizQuestion { q: string; options: string[]; answer: number; explain: string; }
