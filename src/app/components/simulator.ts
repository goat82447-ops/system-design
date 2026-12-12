import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({ selector:'app-simulator', standalone:true, imports:[CommonModule], template:`
<div class="panel pop">
  <h3 style="margin:0 0 6px;font-size:24px">Live Simulator: Load Balancer in Action</h3>
  <p style="color:var(--muted);line-height:1.6;margin:0 0 22px">Drag the sliders. Requests-per-second are spread round-robin across servers; a cache absorbs repeat hits before they ever reach a server. Push past capacity and watch latency explode.</p>
  <div class="sim-grid">
    <div>
      <div class="slider-row"><label><span>Incoming traffic</span><span>{{ rps() }} req/s</span></label>
        <input type="range" min="100" max="5000" step="100" [value]="rps()" (input)="setRps($any($event.target).value)" /></div>
      <div class="slider-row"><label><span>Servers behind the LB</span><span>{{ servers() }}</span></label>
        <input type="range" min="1" max="8" step="1" [value]="servers()" (input)="setServers($any($event.target).value)" /></div>
      <div class="slider-row"><label><span>Cache hit rate</span><span>{{ cache() }}%</span></label>
        <input type="range" min="0" max="95" step="5" [value]="cache()" (input)="setCache($any($event.target).value)" /></div>
      <div class="slider-row"><label><span>Per-server capacity</span><span>600 req/s</span></label>
        <input type="range" min="200" max="1200" step="50" [value]="cap()" (input)="setCap($any($event.target).value)" /></div>
      <button class="btn btn-primary" (click)="spike()">Simulate traffic spike</button>
      <button class="btn" (click)="reset()" style="margin-left:8px">Reset</button>
    </div>
    <div>
      <div class="server-bars">
        @for (s of loads(); track $index) {
          <div class="server-row"><span>Server {{ $index + 1 }}</span>
            <div class="bar"><i [class.hot]="s.pct > 100" [style.width.%]="barWidth(s.pct)"></i></div>
            <span>{{ s.rps | number }} r/s</span></div>
        }
      </div>
      <div class="kpi">
        <div><b>{{ effective() | number }}</b><span>req/s to servers</span></div>
        <div><b>{{ latency() }}ms</b><span>est. p99 latency</span></div>
        <div><b [style.color]="overloaded() ? 'var(--bad)' : 'var(--ok)'">{{ overloaded() ? 'OVERLOADED' : 'Healthy' }}</b><span>system status</span></div>
        <div><b>{{ saved() | number }}</b><span>req/s saved by cache</span></div>
      </div>
    </div>
  </div>
</div>`, })
export class SimulatorComponent implements OnInit, OnDestroy {
  rps = signal(1200); servers = signal(3); cache = signal(70); cap = signal(600);
  tick = signal(0); private timer: any;
  ngOnInit() { this.timer = setInterval(() => this.tick.update(v => v + 1), 900); }
  ngOnDestroy() { clearInterval(this.timer); }
  setRps(v: string) { this.rps.set(Number(v)); } setServers(v: string) { this.servers.set(Number(v)); }
  setCache(v: string) { this.cache.set(Number(v)); } setCap(v: string) { this.cap.set(Number(v)); }
  effective = computed(() => Math.round(this.rps() * (1 - this.cache() / 100)));
  saved = computed(() => this.rps() - this.effective());
  loads = computed(() => { const per = this.effective() / this.servers(); const jitter = (this.tick() % 3) - 1;
    return Array.from({ length: this.servers() }, (_, i) => { const r = Math.max(0, Math.round(per * (1 + jitter * 0.03 * ((i % 2) ? 1 : -1)))); return { rps: r, pct: (r / this.cap()) * 100 }; }); });
  overloaded = computed(() => this.effective() > this.servers() * this.cap());
  latency = computed(() => { const u = this.effective() / (this.servers() * this.cap()); if (u <= 0) return 8; return Math.round(12 + u * u * 180 + (u > 1 ? (u - 1) * 900 : 0)); });
  barWidth(p: number) { return Math.min(100, p); }
  spike() { this.rps.set(Math.min(5000, this.rps() + 1800)); }
  reset() { this.rps.set(1200); this.servers.set(3); this.cache.set(70); this.cap.set(600); }
}
