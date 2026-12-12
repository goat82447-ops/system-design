import { Component, computed, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LESSONS_FULL, CATEGORIES, TOTAL_MINUTES, FullLesson } from './data/lessons-full.data';
import { DiagramComponent } from './components/diagram';
import { SimulatorComponent } from './components/simulator';
import { VisualLabComponent } from './components/visual-lab';
import { QuizComponent } from './components/quiz';
@Component({ selector:'app-root', standalone:true, imports:[CommonModule, DiagramComponent, SimulatorComponent, QuizComponent, VisualLabComponent], template:`
<header class="topbar"><div class="wrap topbar-in">
  <a class="logo" href="#top"><span class="logo-mark">SD</span> System Design</a>
  <nav class="nav"><a href="#lessons">Lessons</a><a href="#player">Player</a><a href="#visuals">Visuals</a><a href="#simulator">Simulator</a><a href="#quiz">Quiz</a><a href="#roadmap">Roadmap</a><a href="#about">About</a></nav>
  <button class="icon-btn" style="margin-left:auto" (click)="toggleTheme()" [attr.aria-label]="'Toggle theme'">{{ theme() === 'dark' ? '☀️' : '🌙' }}</button>
</div></header>
<main id="top" class="wrap">
  <section class="hero pop">
    <span class="eyebrow">✦ Interactive course</span>
    <h1>System design, <span class="grad">one animated idea</span> at a time.</h1>
    <p>Step through load balancing, caching, sharding, consensus, queues and whole-system designs — from one server to millions of users. Every topic from the original course, rebuilt with an advanced interactive UI.</p>
    <div class="hero-cta"><a class="btn btn-primary" href="#lessons">Start learning ↓</a><a class="btn" href="#simulator">Try the simulator</a></div>
    <div class="stats">
      <div class="stat"><b>{{ lessons.length }}</b><span>Lessons</span></div>
      <div class="stat"><b>{{ totalMinutes }} min</b><span>of content</span></div>
      <div class="stat"><b>{{ done().size }} / {{ lessons.length }}</b><span>completed</span></div>
      <div class="stat"><b>{{ progressPct() }}%</b><span>your progress</span></div>
    </div>
    <div class="diagram-box pop" style="max-width:880px;margin:36px auto 0;text-align:left"><app-diagram [highlights]="['client','lb','s1','s2','s3','cache','db']" accent="#e86a2c"></app-diagram><p style="text-align:center;color:var(--muted);margin:4px 0 2px;font-size:13px">Live preview — watch the dots travel: 👤 Client → 🚦 Load Balancer → 🖥️ Servers → 🗄️ Database</p></div>
    <div style="max-width:640px;margin:22px auto 0;text-align:left"><div class="progress-shell"><div class="progress-bar" [style.width.%]="progressPct()"></div></div></div>
  </section>
  <section id="lessons" class="section">
    <h2>All 40 topics</h2>
    <p class="sub">The complete syllabus: foundations, scaling and data, reliability, distributed systems, APIs and security, case studies and engineering practice. Click any lesson to open it in the player.</p>
    <div class="toolbar">
      <label class="search">🔍 <input type="text" placeholder="Search topics… e.g. caching, Raft, saga" [value]="query()" (input)="query.set($any($event.target).value)" /></label>
      <select class="sel" (change)="level.set($any($event.target).value)"><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
    </div>
    <div class="toolbar">
      <button class="chip" [class.active]="category() === ''" (click)="category.set('')">All</button>
      @for (c of categories; track c) { <button class="chip" [class.active]="category() === c" (click)="category.set(c)">{{ c }}</button> }
    </div>
    <div class="grid">
      @for (l of filtered(); track l.slug) {
        <button class="lesson-card" [class.active]="selected()?.slug === l.slug" [style.--ac]="l.accent" (mouseenter)="open(l, false)" (click)="open(l)">
          @if (done().has(l.slug)) { <span class="done-tick">✓</span> }
          <span class="lesson-icon">{{ l.icon }}</span>
          <h3>{{ l.title }}</h3><p>{{ l.tagline }}</p>
          <span class="meta"><span class="pill">{{ l.category }}</span><span class="pill">{{ l.level }}</span><span class="pill">{{ l.minutes }} min</span></span>
        </button>
      }
    </div>
    @if (filtered().length === 0) { <p style="color:var(--muted)">No lessons match your search. Try another keyword.</p> }
  </section>
  <section id="player" class="section">
    @if (selected(); as l) {
      <div class="panel pop">
        <div class="player-head"><div>
          <span class="meta"><span class="pill">{{ l.category }}</span><span class="pill">{{ l.level }}</span><span class="pill">{{ l.minutes }} min</span></span>
          <h3>{{ l.title }}</h3><p class="concept">{{ l.concept }}</p>
        </div><button class="btn" (click)="toggleDone(l.slug)">{{ done().has(l.slug) ? '✓ Completed — undo' : 'Mark complete' }}</button></div>
        <div class="diagram-box"><app-diagram [highlights]="currentStep().highlight" [accent]="l.accent"></app-diagram></div>
        <div class="step-box"><h4>Step {{ step() + 1 }} of {{ l.steps.length }} — {{ currentStep().title }}</h4><p>{{ currentStep().body }}</p></div>
        @if (storyMode()) {
          <div class="story-panel pop"><h4>🧒 Story Mode — {{ l.title }}, Topic step {{ step() + 1 }} of {{ l.steps.length }} (in very simple words)</h4>
          @for (h of currentStep().highlight; track $index) { <div class="analogy"><span style="font-size:19px">{{ iconFor(h) }}</span><span><b>{{ labelFor(h) }}:</b> {{ analogy(h) }}</span></div> }
          <p style="margin:12px 0 0;line-height:1.65;color:var(--muted)">👉 {{ currentStep().body }}</p></div>
        }
        <div class="step-nav">
          <button class="btn" (click)="prev()" [disabled]="step() === 0">← Back</button>
          <button class="btn" (click)="togglePlay()">{{ playing() ? "⏸ Pause story" : "▶ Play story" }}</button><button class="btn" (click)="storyMode.set(!storyMode())">{{ storyMode() ? "🧒 Story ON" : "🧒 Story OFF" }}</button><button class="btn btn-primary" (click)="next()" [disabled]="step() === l.steps.length - 1">Next step →</button>
          @if (step() === l.steps.length - 1) { <button class="btn" (click)="openNext(l)">Next lesson →</button> }
          <div class="dots">@for (s of l.steps; track $index) { <button class="dot" [class.on]="$index === step()" (click)="step.set($index)" [attr.aria-label]="'Step ' + ($index + 1)"></button> }</div>
        </div>
        <div class="takeaways">@for (t of l.takeaways; track $index) { <div><b>Key idea:</b> {{ t }}</div> }</div>
      </div>
    }
  </section>
  <section id="visuals" class="section"><h2>See it move — visual labs</h2><p class="sub">Three bite-size experiments anyone can understand with zero background: where request time goes, why one big server loses to many small ones, and how sharding splits a database.</p><app-visual-lab></app-visual-lab></section>
  <section id="simulator" class="section"><h2>Interactive playground</h2><p class="sub">Theory sticks when you can push it. Break the load balancer, then fix it with cache and more servers.</p><app-simulator></app-simulator></section>
  <section id="quiz" class="section"><h2>Test yourself</h2><p class="sub">Twelve questions across the syllabus, each with an explanation. Aim for a perfect score before your next interview.</p><app-quiz></app-quiz></section>
  <section id="roadmap" class="section">
    <h2>Learning roadmap</h2><p class="sub">The order interviewers and architects actually think in — from one request to global systems.</p>
    <div class="road">
      @for (c of categories; track c; let i = $index) {
        <div class="road-item"><div class="road-num">{{ i + 1 }}</div><div><h4>{{ c }}</h4><p>{{ roadmapText(c) }}</p></div></div>
      }
    </div>
  </section>
  <section id="about" class="section"><div class="panel about">
    <div class="avatar">SD</div>
    <div><span class="eyebrow">About this course</span><h2 style="margin-top:14px">System Design</h2>
    <p class="concept">This interactive system-design course is rebuilt with a modern, advanced UI so every concept can be stepped through visually — diagrams light up as the story unfolds, a live simulator makes scaling tangible, and progress saves automatically in your browser. Work through all 40 topics in order, or jump straight to the case studies.</p>
    <p style="color:var(--muted)">Keyboard: use <kbd>←</kbd> <kbd>→</kbd> in the lesson player. Press Next lesson at the end of each topic to walk the full roadmap.</p></div>
  </div></section>
</main>
<footer><div class="wrap"><span>System Design — an interactive course</span><span>Built with Angular 20 · Deploy-ready for Vercel</span></div></footer>
` })
export class App implements OnInit, OnDestroy {
  lessons = LESSONS_FULL; categories = CATEGORIES; totalMinutes = TOTAL_MINUTES;
  selected = signal<FullLesson>(LESSONS_FULL[1]);
  step = signal(0);
  query = signal(''); category = signal(''); level = signal('');
  theme = signal<'light'|'dark'>('dark');
  done = signal<Set<string>>(new Set());
  filtered = computed(() => this.lessons.filter(l => (!this.category() || l.category === this.category()) && (!this.level() || l.level === this.level()) && ((l.title + ' ' + l.concept + ' ' + l.category).toLowerCase().includes(this.query().toLowerCase()))));
  currentStep = computed(() => this.selected().steps[Math.min(this.step(), this.selected().steps.length - 1)]);
  progressPct = computed(() => Math.round((this.done().size / this.lessons.length) * 100));
  storyMode = signal(true); playing = signal(false); private playTimer: any;
  NODE_INFO: Record<string, [string,string,string]> = {
    client:['👤','Client (you)','A person using the app on their phone. Every journey starts here.'],
    edge:['🌍','CDN Edge','A helper office very close to your home that keeps ready copies of photos and pages, so answers come fast.'],
    lb:['🚦','Load Balancer','A traffic cop at the door. It looks at all the counters and sends each visitor to a free one.'],
    origin:['🖥️','Origin','The main office where the original copy of everything is kept.'],
    server:['🖥️','Server','One office worker doing the job — the first version of every system starts with just one.'], leader:['👑','Leader','The team captain. Everyone follows the captain notebook, so all copies stay the same.'],
    s1:['🖥️','Server 1','An office worker who helps visitors. They all do the same job, so anyone can help you.'],
    s2:['🖥️','Server 2','Another office worker. If one is busy or sick, the others still keep working.'],
    s3:['🖥️','Server 3','Another office worker. More workers means more visitors can be helped at the same time.'],
    cache:['⚡','Cache','A small shortcut notebook with recent answers written down. Checking it is much faster than searching the big cabinet.'],
    db:['🗄️','Database','The big filing cabinet where everything is stored safely forever. Searching it is slower, so we use the shortcut notebook first.'],
    queue:['📬','Queue','An inbox tray. Work slips are dropped here and picked up one by one — nothing gets lost during a rush.'],
    mem:['🧠','Memory','Short-term memory. Super fast, but forgets everything if the power goes off.'],
    f1:['📋','Follower','A helper who keeps a copy of the captains notebook, ready to take over if the captain is absent.'],
    f2:['📋','Follower 2','A second helper keeping another copy of the notebook. If the leader or the first follower fails, this copy can take over — having two copies means one failure is survivable.'],
    w1:['👷','Worker 1','A back-room worker doing slow jobs quietly, like sending emails, while you do not have to wait.'],
    w2:['👷','Worker 2','Another back-room worker. Together they chew through the inbox tray quickly.'],
    shard1:['🧩','Shard 1','One of many small cabinets. Each cabinet stores only one slice of the collection, like A to M.'],
    shard2:['🧩','Shard 2','Another small cabinet holding a different slice, like N to Z. Together they hold everything.'],
    shard3:['🧩','Shard 3','A third cabinet. Adding more cabinets is how the storage grows without one giant cabinet.'],
  };
  iconFor(k: string) { const v = this.NODE_INFO[k === 'server' ? 's1' : k]; return v ? v[0] : '🖥️'; }
  labelFor(k: string) { const v = this.NODE_INFO[k]; return v ? v[1] : k; }
  analogy(k: string) { const v = this.NODE_INFO[k]; return v ? v[2] : 'One part of the system working together with the others.'; }
  togglePlay() { if (this.playing()) { this.stopPlay(); } else { this.startPlay(); } } startPlay() { this.playing.set(true); this.playTimer = setInterval(() => { const l = this.selected(); if (this.step() < l.steps.length - 1) { this.step.update(x => x + 1); } else { const i = this.lessons.findIndex(x => x.slug === l.slug); this.selected.set(this.lessons[(i + 1) % this.lessons.length]); this.step.set(0); window.scrollTo({ top: document.getElementById('player')?.offsetTop || 0, behavior: 'smooth' }); } }, 3400); }
  stopPlay() { this.playing.set(false); if (this.playTimer) { clearInterval(this.playTimer); this.playTimer = null; } }
  ngOnDestroy() { this.stopPlay(); }
  ngOnInit() {
    try { const t = localStorage.getItem('sdt:theme'); if (t === 'light' || t === 'dark') this.theme.set(t); const d = JSON.parse(localStorage.getItem('sdt:done') || '[]'); this.done.set(new Set(d)); } catch {}
    document.documentElement.dataset['theme'] = this.theme();
    window.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') this.next(); if (e.key === 'ArrowLeft') this.prev(); });
  }
  toggleTheme() { this.theme.update(t => t === 'dark' ? 'light' : 'dark'); document.documentElement.dataset['theme'] = this.theme(); try { localStorage.setItem('sdt:theme', this.theme()); } catch {} }
  open(l: FullLesson, scroll = true) { this.selected.set(l); this.step.set(0); if (scroll) { document.getElementById('player')?.scrollIntoView({ behavior: 'smooth' }); this.startPlay(); } }
  next() { const l = this.selected(); if (this.step() < l.steps.length - 1) this.step.update(s => s + 1); }
  prev() { if (this.step() > 0) this.step.update(s => s - 1); }
  openNext(l: FullLesson) { const i = this.lessons.findIndex(x => x.slug === l.slug); const n = this.lessons[(i + 1) % this.lessons.length]; this.open(n); }
  toggleDone(slug: string) { const d = new Set(this.done()); if (d.has(slug)) d.delete(slug); else d.add(slug); this.done.set(d); try { localStorage.setItem('sdt:done', JSON.stringify([...d])); } catch {} }
  roadmapText(c: string) { const m: Record<string,string> = {
    'Foundations':'Requests, scaling axes, statelessness, latency maths and estimation — the vocabulary everything else uses.',
    'Scaling & Data':'Balancers, caches, CDNs, sharding, hashing, replication and storage engines that carry growth.',
    'Reliability':'Redundancy, queues, pub/sub, batch vs stream and realtime push keep systems alive under failure and spikes.',
    'Distributed Systems':'CAP, consensus, transactions, sagas, discovery and microservices — agreeing on truth across machines.',
    'APIs & Security':'API contracts, authn/authz, encryption, rate limits and timeouts that make services safe and survivable.',
    'Case Studies':'Full system designs: URL shortener, chat and news feed, composed from every idea before them.',
    'Engineering':'Observability, testing distributed systems and CI/CD — how professionals ship and operate all of it.' }; return m[c] || ''; }
}
