import { Component, signal, computed } from '@angular/core';
import { NgFor } from '@angular/common';
import { QUIZ } from '../data/quiz.data';
@Component({ selector:'app-quiz', standalone:true, imports:[NgFor], template:`
<div class="panel pop">
  <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center">
    <h3 style="margin:0;font-size:24px">Quick Check Quiz</h3>
    <span class="pill">Score: {{ score() }} / {{ total }}</span>
  </div>
  <div class="progress-shell" style="margin:16px 0 22px"><div class="progress-bar" [style.width.%]="pct()"></div></div>
  @for (item of questions; track $index; let qi = $index) {
    <div class="quiz-q">
      <h4>{{ $index + 1 }}. {{ item.q }}</h4>
      @for (opt of item.options; track $index) {
        <button class="opt" [class.right]="picked(qi) !== null && $index === item.answer" [class.wrong]="picked(qi) === $index && $index !== item.answer" (click)="answer(qi, $index)">{{ 'ABCD'[$index] }}. {{ opt }}</button>
      }
      @if (picked(qi) !== null) { <p class="explain"><b>Why:</b> {{ item.explain }}</p> }
    </div>
  }
  @if (pct() === 100) { <div style="text-align:center;padding:10px"><h3>{{ verdict() }}</h3><button class="btn btn-primary" (click)="restart()">Play again</button></div> }
</div>` })
export class QuizComponent {
  questions = QUIZ; total = QUIZ.length;
  picks = signal<(number|null)[]>(Array(QUIZ.length).fill(null));
  picked(i: number) { return this.picks()[i]; }
  score = computed(() => this.picks().filter((p, i) => p === QUIZ[i].answer).length);
  pct = computed(() => (this.picks().filter(p => p !== null).length / this.total) * 100);
  verdict = computed(() => { const s = this.score(); return s === this.total ? 'Perfect score. Interview-ready.' : s >= this.total * 0.7 ? 'Strong — review the explanations you missed.' : 'Good start — revisit the lessons above and retry.'; });
  answer(qi: number, oi: number) { if (this.picks()[qi] !== null) return; const next = [...this.picks()]; next[qi] = oi; this.picks.set(next); }
  restart() { this.picks.set(Array(QUIZ.length).fill(null)); }
}
