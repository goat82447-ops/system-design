import { Component, Input } from '@angular/core';
interface N { key: string; label: string; icon: string; x: number; y: number; cyl?: boolean; }
const NODES: N[] = [
  { key:'client', label:'Client', icon:'👤', x:60, y:185 },
  { key:'edge', label:'CDN Edge', icon:'🌍', x:200, y:60 },
  { key:'lb', label:'Load Balancer', icon:'🚦', x:200, y:185 },
  { key:'origin', label:'Origin', icon:'🖥️', x:200, y:305 },
  { key:'leader', label:'Leader', icon:'👑', x:365, y:60 },
  { key:'s1', label:'Server 1', icon:'🖥️', x:365, y:140 },
  { key:'s2', label:'Server 2', icon:'🖥️', x:365, y:220 },
  { key:'s3', label:'Server 3', icon:'🖥️', x:365, y:300 },
  { key:'cache', label:'Cache', icon:'⚡', x:545, y:60 },
  { key:'db', label:'Database', icon:'🗄️', x:545, y:150, cyl:true },
  { key:'queue', label:'Queue', icon:'📬', x:545, y:240 },
  { key:'mem', label:'Memory', icon:'🧠', x:545, y:325 },
  { key:'f1', label:'Follower 1', icon:'🖥️', x:715, y:80 },
  { key:'w1', label:'Worker 1', icon:'👷', x:715, y:170 },
  { key:'w2', label:'Worker 2', icon:'👷', x:715, y:260 },
  { key:'shard1', label:'Shard 1', icon:'🧩', x:715, y:345, cyl:true },
  { key:'shard2', label:'Shard 2', icon:'🧩', x:855, y:110, cyl:true },
  { key:'shard3', label:'Shard 3', icon:'🧩', x:855, y:300, cyl:true },
];
const LINKS: [string,string][] = [['client','lb'],['client','edge'],['lb','s1'],['lb','s2'],['lb','s3'],['edge','origin'],['s1','cache'],['s1','db'],['s2','db'],['leader','f1'],['leader','s1'],['leader','db'],['s1','queue'],['queue','w1'],['queue','w2'],['db','shard1'],['db','shard2'],['db','shard3'],['s3','mem']];
@Component({ selector:'app-diagram', standalone:true, template:`
<svg viewBox="0 0 920 410" width="100%" role="img" aria-label="Animated system diagram" style="min-width:600px">
  @for (l of links; track $index) {
    <path [attr.id]="pathId($index)" [attr.d]="linkD(l)" fill="none" class="flow"
      [attr.stroke]="linkHot(l) ? accent : 'var(--line)'" [attr.stroke-width]="linkHot(l) ? 3.5 : 2" [attr.opacity]="linkHot(l) ? 1 : 0.45" />
  }
  @for (l of links; track $index) {
    @if (linkHot(l)) {
      <circle r="6" [attr.fill]="accent" stroke="#fff" stroke-width="2" class="packet">
        <animateMotion dur="2.2s" repeatCount="indefinite"><mpath [attr.href]="'#' + pathId($index)"></mpath></animateMotion>
      </circle>
      <circle r="4" fill="#fff" [attr.opacity]="0.9">
        <animateMotion dur="2.2s" begin="-1.1s" repeatCount="indefinite"><mpath [attr.href]="'#' + pathId($index)"></mpath></animateMotion>
      </circle>
    }
  }
  @for (n of nodes; track n.key) {
    <g [attr.opacity]="dim(n.key)">
      @if (hot(n.key)) { <circle class="pulse-ring" [attr.cx]="n.x" [attr.cy]="n.y - 16" r="62" fill="none" [attr.stroke]="accent" stroke-width="2.5" /> }
      <ellipse [attr.cx]="n.x" [attr.cy]="n.y + 30" rx="58" ry="12" fill="#000" opacity="0.10" />
      @if (n.cyl) {
        <path [attr.d]="cylBody(n)" [attr.fill]="side(n)" [attr.stroke]="edgeC(n)" stroke-width="2" />
        <ellipse [attr.cx]="n.x" [attr.cy]="n.y - 28" rx="44" ry="13" [attr.fill]="top(n)" [attr.stroke]="edgeC(n)" stroke-width="2" />
        <text [attr.x]="n.x" [attr.y]="n.y - 33" text-anchor="middle" font-size="15">{{ n.icon }}</text>
      } @else {
        <polygon [attr.points]="leftP(n)" [attr.fill]="side(n)" [attr.stroke]="edgeC(n)" stroke-width="2" stroke-linejoin="round" />
        <polygon [attr.points]="rightP(n)" [attr.fill]="shade(base(n), 0.70)" [attr.stroke]="edgeC(n)" stroke-width="2" stroke-linejoin="round" />
        <polygon [attr.points]="topP(n)" [attr.fill]="top(n)" [attr.stroke]="edgeC(n)" stroke-width="2" stroke-linejoin="round" />
        <text [attr.x]="n.x" [attr.y]="n.y - 20" text-anchor="middle" font-size="17">{{ n.icon }}</text>
      }
      <text [attr.x]="n.x" [attr.y]="n.y + 40" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--ink)">{{ n.label }}</text>
    </g>
  }
</svg>` })
export class DiagramComponent {
  @Input() highlights: string[] = [];
  @Input() accent = '#e86a2c';
  nodes = NODES; links = LINKS;
  uid = 'd' + Math.floor(Math.random() * 1e9);
  pos(k: string) { if (k === 'server') return NODES.find(n => n.key === 's1') || NODES[0]; return NODES.find(n => n.key === k) || NODES[0]; }
  hot(k: string) { return this.highlights.includes(k) || (k === 's1' && this.highlights.includes('server')) || (k === 'f1' && this.highlights.includes('f2')); }
  dim(k: string) { return this.highlights.length === 0 || this.hot(k) ? 1 : 0.38; }
  linkHot(l: [string,string]) { return this.hot(l[0]) && this.hot(l[1]); }
  pathId(i: number) { return this.uid + '-' + i; }
  linkD(l: [string,string]) { const a = this.pos(l[0]), b = this.pos(l[1]); const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 14; return `M ${a.x} ${a.y - 10} Q ${mx} ${my} ${b.x} ${b.y - 10}`; }
  base(n: N) { return this.hot(n.key) ? this.accent : '#b9ac97'; }
  top(n: N) { return this.shade(this.base(n), 1.22); }
  side(n: N) { return this.shade(this.base(n), 0.92); }
  edgeC(n: N) { return this.hot(n.key) ? this.shade(this.accent, 0.72) : '#8a7d68'; }
  shade(hex: string, f: number) { const v = hex.replace('#',''); const num = parseInt(v.length === 3 ? v.split('').map(c => c + c).join('') : v, 16); const r = Math.min(255, Math.round(((num >> 16) & 255) * f)), g = Math.min(255, Math.round(((num >> 8) & 255) * f)), b = Math.min(255, Math.round((num & 255) * f)); return `rgb(${r},${g},${b})`; }
  topP(n: N) { const w = 52, d = 20, h = 26; return `${n.x},${n.y - h - d} ${n.x + w},${n.y - h} ${n.x},${n.y - h + d} ${n.x - w},${n.y - h}`; }
  leftP(n: N) { const w = 52, d = 20, h = 26; return `${n.x - w},${n.y - h} ${n.x},${n.y - h + d} ${n.x},${n.y + d} ${n.x - w},${n.y}`; }
  rightP(n: N) { const w = 52, d = 20, h = 26; return `${n.x + w},${n.y - h} ${n.x},${n.y - h + d} ${n.x},${n.y + d} ${n.x + w},${n.y}`; }
  cylBody(n: N) { return `M ${n.x - 44} ${n.y - 28} L ${n.x - 44} ${n.y + 14} A 44 13 0 0 0 ${n.x + 44} ${n.y + 14} L ${n.x + 44} ${n.y - 28}`; }
}
