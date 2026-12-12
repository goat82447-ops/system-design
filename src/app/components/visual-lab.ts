import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({ selector: 'app-visual-lab', standalone: true, imports: [CommonModule], template: `
<div class="panel pop">
  <div class="toolbar" style="margin-bottom:18px">
    <button class="chip" [class.active]="mode() === 'waterfall'" (click)="mode.set('waterfall')">⏱️ Request waterfall</button>
    <button class="chip" [class.active]="mode() === 'scaling'" (click)="mode.set('scaling')">📈 Scale out visually</button>
    <button class="chip" [class.active]="mode() === 'sharding'" (click)="mode.set('sharding')">🧩 Sharding split</button>
  </div>

  @if (mode() === 'waterfall') {
    <h3 style="margin:0 0 6px;font-size:24px">Where does one request spend its time?</h3>
    <p style="color:var(--muted);line-height:1.6;max-width:720px">Every hop adds milliseconds. Toggle the CDN and the cache — the bars shrink live, and the total at the bottom is what the user actually feels.</p>
    <div class="toolbar">
      <button class="btn" (click)="cdnOn.set(!cdnOn())">{{ cdnOn() ? '🌍 CDN: ON' : '🌍 CDN: OFF' }}</button>
      <button class="btn" (click)="cacheOn.set(!cacheOn())">{{ cacheOn() ? '⚡ Cache: ON' : '⚡ Cache: OFF' }}</button>
    </div>
    <div class="server-bars">
      @for (s of segments(); track s.label) {
        <div class="server-row" style="grid-template-columns:130px 1fr 74px">
          <span>{{ s.icon }} {{ s.label }}</span>
          <div class="bar"><i [style.width.%]="segWidth(s.ms)" [style.background]="s.color"></i></div>
          <span>{{ s.ms }} ms</span>
        </div>
      }
    </div>
    <div style="display:flex;height:26px;border-radius:99px;overflow:hidden;margin-top:18px;border:1px solid var(--line)">
      @for (s of segments(); track s.label) {
        <div [style.width.%]="segPct(s.ms)" [style.background]="s.color" [title]="s.label + ': ' + s.ms + 'ms'"></div>
      }
    </div>
    <div class="kpi">
      <div><b>{{ totalMs() }} ms</b><span>total request time</span></div>
      <div><b [style.color]="totalMs() <= 150 ? 'var(--ok)' : 'var(--bad)'">{{ totalMs() <= 150 ? 'Feels instant 🚀' : 'Users feel the wait 🐌' }}</b><span>verdict</span></div>
      <div><b>{{ savedMs() }} ms</b><span>saved by CDN + cache</span></div>
    </div>
    <p style="color:var(--muted);line-height:1.6;margin:14px 0 0">{{ waterfallTip() }}</p>
  }

  @if (mode() === 'scaling') {
    <h3 style="margin:0 0 6px;font-size:24px">One big server vs many small servers</h3>
    <p style="color:var(--muted);line-height:1.6;max-width:720px">Drag the traffic up. On the left, a single vertical server fills up and then breaks. On the right, adding identical small servers shares the same load — each bar sinks back to green.</p>
    <div class="slider-row" style="max-width:520px"><label><span>Incoming traffic</span><span>{{ traffic() }} req/s</span></label>
      <input type="range" min="200" max="4800" step="100" [value]="traffic()" (input)="traffic.set($any($event.target).valueAsNumber)" /></div>
    <div class="slider-row" style="max-width:520px"><label><span>Servers (scale out)</span><span>{{ servers() }}</span></label>
      <input type="range" min="1" max="8" step="1" [value]="servers()" (input)="servers.set($any($event.target).valueAsNumber)" /></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px">
      <div style="border:1px dashed var(--bad);border-radius:18px;padding:18px;background:var(--bg2)">
        <b>🧱 Vertical — 1 big server</b>
        <div class="bar" style="margin:14px 0;height:22px"><i [class.hot]="verticalPct() > 100" [style.width.%]="barWidth(verticalPct())"></i></div>
        <span style="color:var(--muted);font-weight:700">{{ traffic() | number }} / 1,500 req/s capacity — {{ verticalPct() | number:'1.0-0' }}%</span>
        <p style="line-height:1.6;color:var(--muted);margin:8px 0 0">{{ verticalPct() > 100 ? '💥 Over capacity. Bigger boxes cost exponentially more — and still die as one unit.' : 'OK for now… but the ceiling is close and there is no backup.' }}</p>
      </div>
      <div style="border:1px solid var(--line);border-radius:18px;padding:18px;background:var(--bg2)">
        <b>🧮 Horizontal — {{ servers() }} small servers (600 req/s each)</b>
        <div class="server-bars" style="margin-top:14px">
          @for (s of serverBars(); track $index) {
            <div class="server-row"><span>S{{ $index + 1 }}</span><div class="bar"><i [class.hot]="s.pct > 100" [style.width.%]="barWidth(s.pct)"></i></div><span>{{ s.rps | number }} r/s</span></div>
          }
        </div>
        <p style="line-height:1.6;color:var(--muted);margin:10px 0 0">{{ overloaded() ? '💥 Even the fleet is overloaded — add more servers or add a cache.' : '✅ Load is shared. Lose one server and the others absorb its slice.' }}</p>
      </div>
    </div>
  }

  @if (mode() === 'sharding') {
    <h3 style="margin:0 0 6px;font-size:24px">Splitting one huge database into shards</h3>
    <p style="color:var(--muted);line-height:1.6;max-width:720px">Each letter is a slice of the data (A–Z). With one shard everything sits in one cabinet and every search scans it all. Add shards and the range splits into contiguous blocks (with 2 shards: A–M and N–Z) — each cabinet holds less, and a lookup only visits the one block that owns its key.</p>
    <div class="toolbar">
      @for (n of [1,2,3,4]; track n) {
        <button class="chip" [class.active]="shards() === n" (click)="shards.set(n)">{{ n }} shard{{ n > 1 ? 's' : '' }}</button>
      }
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px">
      @for (box of shardBoxes(); track $index) {
        <div style="border:1px solid var(--line);border-radius:18px;padding:16px;background:var(--bg2)">
          <b>🗄️ Shard {{ $index + 1 }}</b>
          <span style="color:var(--muted);font-weight:700"> · {{ box.length }} slices</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">
            @for (ch of box; track ch) {
              <span style="width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-weight:900;color:#fff;background:linear-gradient(135deg,var(--accent),var(--accent2))">{{ ch }}</span>
            }
          </div>
          <div class="bar" style="margin-top:12px"><i [style.width.%]="box.length / 26 * 100"></i></div>
        </div>
      }
    </div>
    <p style="color:var(--muted);line-height:1.6;margin:14px 0 0">With {{ shards() }} shard{{ shards() > 1 ? 's' : '' }}, a lookup only searches about {{ lookupShare() }}% of the data instead of 100%. That is why sharding is how storage grows past one machine.</p>
  }
</div>` })
export class VisualLabComponent {
  mode = signal<'waterfall' | 'scaling' | 'sharding'>('waterfall');
  cdnOn = signal(true); cacheOn = signal(true);
  traffic = signal(1200); servers = signal(3); shards = signal(2);

  segments = computed(() => [
    { label: 'DNS', icon: '🔎', ms: 20, color: '#3b82c4' },
    { label: 'TLS', icon: '🔒', ms: 40, color: '#7c5cd6' },
    { label: this.cdnOn() ? 'CDN edge' : 'Far origin', icon: '🌍', ms: this.cdnOn() ? 15 : 180, color: '#1f9d63' },
    { label: 'Load balancer', icon: '🚦', ms: 5, color: '#e86a2c' },
    { label: 'App server', icon: '🖥️', ms: 30, color: '#e8b02c' },
    { label: this.cacheOn() ? 'Cache hit' : 'Database', icon: this.cacheOn() ? '⚡' : '🗄️', ms: this.cacheOn() ? 5 : 120, color: this.cacheOn() ? '#1f9d63' : '#d64541' },
    { label: 'Response', icon: '👤', ms: 20, color: '#3b82c4' },
  ]);
  totalMs = computed(() => this.segments().reduce((a, s) => a + s.ms, 0));
  savedMs = computed(() => 435 - this.totalMs());
  segWidth(ms: number) { return Math.min(100, ms / 200 * 100); }
  segPct(ms: number) { return ms / this.totalMs() * 100; }
  waterfallTip = computed(() => {
    if (!this.cdnOn() && !this.cacheOn()) return 'Worst case: a far-away database on every request. This is the “slow website” users abandon.';
    if (!this.cdnOn()) return 'Cache helps, but every user still travels far to reach you. A CDN edge near the user removes most of that distance.';
    if (!this.cacheOn()) return 'CDN is fast, but the app still queries the database every time. A cache absorbs repeat reads in ~5 ms.';
    return 'Best case: edge + cache mean most of the time is spent in a few nearby, fast hops.';
  });

  verticalPct = computed(() => this.traffic() / 1500 * 100);
  serverBars = computed(() => Array.from({ length: this.servers() }, () => {
    const rps = Math.round(this.traffic() / this.servers());
    return { rps, pct: rps / 600 * 100 };
  }));
  overloaded = computed(() => this.traffic() > this.servers() * 600);
  barWidth(p: number) { return Math.min(100, p); }

  letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  shardBoxes = computed(() => { const size = Math.ceil(this.letters.length / this.shards()); return Array.from({ length: this.shards() }, (_, i) => this.letters.slice(i * size, (i + 1) * size)); });
  lookupShare = computed(() => Math.round(100 / this.shards()));
}
