/* E5-VS platform v0.8 - literature-verified data + interactions */
const STRUCTURES = (typeof STRUCTURE_DATA !== 'undefined') ? STRUCTURE_DATA.slice() : [];
const LIGANDS = (typeof LIGAND_PROPS !== 'undefined')
  ? Object.values(LIGAND_PROPS)
  : ((typeof LIGANDS_EMBEDDED !== 'undefined') ? LIGANDS_EMBEDDED.map(x=>({name:x.name, cid:x.cid, formula:x.MolecularFormula, mw_calc:x.MolecularWeight, smiles:x.CanonicalSMILES, inchikey:x.InChIKey})) : []);

const DEMO_SCORES = [-7.8,-7.4,-7.1,-6.9,-6.6,-6.5,-6.3,-6.1,-5.9,-5.7,-5.5];
/* Life 2025, 15(5):771, PMID 40430198 — 文献报告值，仅作对照，不等于本平台计算 */
const LITERATURE_HITS = {
  '绿原酸': {score:-13.3289, site:'ATP位点', ref:'Life 2025'},
  '诃子酸 chebulic acid': {score:-11.3933, site:'ATP位点', ref:'Life 2025'},
  '迷迭香酸': {score:-9.8999, site:'ATP位点', ref:'Life 2025'},
  '柠檬酸': {score:-9.59471, site:'ATP位点', ref:'Life 2025'},
};

function navigate(page){
  document.querySelectorAll('.page').forEach(el=>el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el=>el.classList.remove('active'));
  document.getElementById('page-'+page)?.classList.add('active');
  document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
  if(page==='mechanism') setTimeout(initViewer,30);
}
document.querySelectorAll('.nav-item').forEach(el=>el.addEventListener('click',()=>navigate(el.dataset.page)));

/* ---------------- Structures ---------------- */
function renderStructures(){
  const q=(document.getElementById('structSearch').value||'').trim().toLowerCase();
  const f=document.getElementById('structFilter').value;
  const list=STRUCTURES.filter(s=>{
    const hay=(s.id+' '+s.state+' '+s.title+' '+s.note+' '+s.tags.join(' ')).toLowerCase();
    return (!q||hay.includes(q)) && (!f||s.tags.includes(f));
  });
  document.getElementById('structCount').textContent=`显示 ${list.length} / ${STRUCTURES.length}`;
  document.getElementById('structGrid').innerHTML=list.map(s=>{
    const res=s.resolution?`${s.resolution} Å`:'分辨率待核';
    const badge=s.id==='9IM3'?'<span class="tag warn">核心结构</span>':'';
    return `<div class="card struct-card">
      <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><div class="pdb">${s.id}</div><span class="tag teal">${res}</span>${badge}</div>
      <h3>${s.state}</h3>
      <p class="sub">${s.method||'cryo-EM'} · ${s.chains} 条链 · ${s.size_mb} MB</p>
      <div class="kv"><span class="k">标题</span><span>${s.title}</span><span class="k">沉积</span><span>${s.deposited||'-'}</span><span class="k">说明</span><span>${s.note}</span></div>
      <div>${s.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
      <div class="card-actions">
        <a class="btn sm" href="${s.file}" download>下载 mmCIF</a>
        <a class="btn sm" href="https://www.rcsb.org/structure/${s.id}" target="_blank" rel="noopener">RCSB 详情</a>
        <button class="btn sm" onclick="pymolCmd('${s.id}')">PyMOL 命令</button>
      </div>
    </div>`;
  }).join('');
}
document.getElementById('structSearch').addEventListener('input',renderStructures);
document.getElementById('structFilter').addEventListener('change',renderStructures);

function pymolCmd(id){
  const cmd=`# 打开结构\nfetch ${id}.cif\n\n# dsDNA 通道关键残基（若结构中编号一致）\nselect dsDNA_site, resi 249+286+315+317\nshow sticks, dsDNA_site\ncolor magenta, dsDNA_site\n\n# ATP 位点参考\nselect ATP_site, resi 509\nshow sticks, ATP_site\ncolor yellow, ATP_site\n\n# 导出图片\nray 1200, 800\npng ${id}_site.png`;
  document.getElementById('taskOutput').textContent=cmd;
  navigate('tasks');
}

/* ---------------- Ligands ---------------- */
function renderLigands(){
  const q=(document.getElementById('ligandSearch').value||'').trim().toLowerCase();
  const sort=document.getElementById('ligandSort').value;
  let list=LIGANDS.filter(l=>{
    const hay=[l.name,l.formula,l.smiles,l.inchikey,l.cid].join(' ').toLowerCase();
    return !q||hay.includes(q);
  });
  if(sort==='mw_asc') list.sort((a,b)=>a.mw_calc-b.mw_calc);
  if(sort==='mw_desc') list.sort((a,b)=>b.mw_calc-a.mw_calc);
  if(sort==='qed') list.sort((a,b)=>(b.qed||0)-(a.qed||0));
  if(sort==='logp') list.sort((a,b)=>(b.logp||0)-(a.logp||0));
  document.getElementById('ligandCount').textContent=`显示 ${list.length} / ${LIGANDS.length}`;
  document.getElementById('ligandBody').innerHTML=list.map(l=>{
    const v=l.lipinski_violations||0;
    const vclass=v===0?'ok':v<=2?'mid':'bad';
    return `<tr>
      <td><a href="${l.image||'assets/ligands/'+encodeURIComponent(l.name)+'.png'}" target="_blank" rel="noopener"><img class="molthumb" src="${l.image||'assets/ligands/'+encodeURIComponent(l.name)+'.png'}" alt="${l.name} 结构式"></a></td>
      <td><strong>${l.name}</strong>${LITERATURE_HITS[l.name]?`<div style="font-size:10px;color:#0d9488;margin-top:3px">文献命中 · ${LITERATURE_HITS[l.name].score} kcal/mol</div>`:''}${l.source_note?`<div style="font-size:10px;color:var(--muted);margin-top:2px">${l.source_note}</div>`:''}</td>
      <td class="mono"><a href="https://pubchem.ncbi.nlm.nih.gov/compound/${l.cid}" target="_blank" rel="noopener">${l.cid}</a></td>
      <td class="mono">${l.formula||'-'}</td>
      <td class="mono">${l.mw_calc||l.MolecularWeight||'-'}</td>
      <td class="mono">${l.logp??'-'}</td>
      <td class="mono">${l.hbd??'-'} / ${l.hba??'-'}</td>
      <td class="mono">${l.tpsa??'-'}</td>
      <td class="mono">${l.qed??'-'}</td>
      <td><span class="pill ${vclass}">${v}</span></td>
      <td class="mono">${l.esol_logs??'-'} (${l.solubility_class||'-'})</td>
      <td><a class="btn sm" href="data/ligands/${encodeURIComponent(l.name)}.sdf" download>SDF</a></td>
    </tr>`;
  }).join('');
}
document.getElementById('ligandSearch').addEventListener('input',renderLigands);
document.getElementById('ligandSort').addEventListener('change',renderLigands);

/* ---------------- Force fields ---------------- */
function renderForcefields(){
  const d=(typeof FF_DATA!=='undefined')?FF_DATA:null;
  if(!d) return;
  document.getElementById('ffShim').textContent=d.shim.join('\n');
  const cards=d.forcefields.map(ff=>{
    const files=ff.files.map(f=>`<li><a href="${ff.dir}/${f.name}" download>${f.name}</a> <span class="tag gray">${f.size_kb} KB</span> — ${f.note}</li>`).join('');
    const beads=(ff.bead_types||[]).slice(0,24).map(b=>`<span class="tag">${b}</span>`).join('');
    const extra=ff.extra?Object.entries(ff.extra).map(([k,v])=>`<li><a href="${ff.dir}/${k}" download>${k}</a> — ${v.label}，${v.count} 个分子</li>`).join(''):'';
    return `<div class="card">
      <h3>${ff.name} <span class="tag teal">${ff.version}</span></h3>
      <p class="sub">${ff.role}</p>
      <div class="kv"><span class="k">目录</span><span class="mono">${ff.dir}</span><span class="k">bead 类型</span><span>${ff.bead_count} 个（实测解析）</span><span class="k">映射</span><span class="mono">${ff.mapping}</span></div>
      <ul style="font-size:12px;color:#334155;padding-left:18px">${files}${extra}</ul>
      <div style="margin:8px 0">${beads}${(ff.bead_types||[]).length>24?' …':''}</div>
      <p style="font-size:11px;color:var(--warn)">${ff.caveat}</p>
    </div>`;
  }).join('');
  document.getElementById('ffCards').innerHTML=cards;
  const sel=document.getElementById('mdpSelect');
  sel.innerHTML=Object.keys(d.mdp).map(k=>`<option value="${k}">${k}</option>`).join('');
  const showMdp=()=>{
    const k=sel.value;
    const lines=Object.entries(d.mdp[k]||{}).map(([a,b])=>`${a.padEnd(24)}= ${b}`).join('\n');
    document.getElementById('mdpBox').textContent=`; ${k}\n${lines}`;
  };
  sel.addEventListener('change',showMdp); showMdp();
  document.getElementById('scriptGrid').innerHTML=d.scripts.map(s=>`<a class="btn sm" style="display:block;text-align:left;margin-bottom:6px" href="data/forcefields/scripts/${s}" download>${s}</a>`).join('');
}

/* ---------------- Other force fields (reference only) ---------------- */
function renderOtherFF(){
  const d=window.OTHER_FF;
  if(!d) return;
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const localRows=d.local_files.map(f=>`<tr><td>${esc(f.category)}</td><td class="mono">${esc(f.name)}</td><td>${f.size_kb} KB / ${f.lines} 行</td><td>${esc(f.note)}</td><td class="mono" style="font-size:10px;word-break:break-all">${esc(f.path)}</td></tr>`).join('');
  const groupRows=d.local_groups.map(g=>`<tr><td>${esc(g.category)}</td><td>${g.count} 个</td><td>${esc(g.names.join('、'))}</td><td>${esc(g.note)}</td></tr>`).join('');
  document.getElementById('ffLocalExtra').innerHTML=`
    <div class="table-wrap"><table><thead><tr><th>类别</th><th>文件</th><th>规模</th><th>说明</th><th>本机路径</th></tr></thead><tbody>${localRows}</tbody></table></div>
    <div class="table-wrap" style="margin-top:10px"><table><thead><tr><th>分组</th><th>数量</th><th>文件</th><th>说明</th></tr></thead><tbody>${groupRows}</tbody></table></div>`;

  const fams=[...new Set(d.public.map(x=>x.family))];
  document.getElementById('ffPublicCards').innerHTML=fams.map(fam=>{
    const items=d.public.filter(x=>x.family===fam).map(x=>`
      <div style="border-top:1px solid var(--border);padding-top:8px;margin-top:8px">
        <b>${esc(x.name)}</b> <span class="tag warn">仅资料 · 未入库</span>
        <div class="sub" style="margin:4px 0"><b>适用：</b>${esc(x.scope)} ｜ <b>分辨率：</b>${esc(x.resolution)}</div>
        <div class="sub" style="margin:4px 0">${esc(x.point)}</div>
        <div class="sub" style="margin:4px 0"><b>GROMACS：</b>${esc(x.gmx)}</div>
        <div class="sub" style="margin:4px 0"><b>出处：</b>${esc(x.ref)}</div>
        ${(x.sources||[]).map(u=>`<a class="btn sm" style="margin:2px 4px 0 0" href="${esc(u)}" target="_blank" rel="noopener">原始链接 ↗</a>`).join('')}
      </div>`).join('');
    return `<div class="card"><h3>${esc(fam)}</h3>${items}</div>`;
  }).join('');

  document.getElementById('ffCompareTable').innerHTML=`<thead><tr><th>力场</th><th>分辨率</th><th>典型时间步</th><th>适用体系</th><th>GROMACS 支持</th><th>本机状态</th></tr></thead><tbody>${
    d.compare.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="mono">${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td><td><span class="tag ${r[5]==='selectable'?'teal':'warn'}">${esc(r[5])}</span> ${esc(r[6])}</td></tr>`).join('')
  }</tbody>`;

  document.getElementById('ffSourceList').innerHTML=d.sources.map(s=>`<div style="margin:6px 0"><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])} ↗</a> <span class="sub">— ${esc(s[2])}</span></div>`).join('');
}

/* ---------------- Atomistic force fields (downloaded) ---------------- */
function renderAtomisticFF(){
  const d=window.ATOMISTIC_FF;
  if(!d) return;
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  document.getElementById('atomisticCards').innerHTML=d.forcefields.map(f=>`
    <div style="border-top:1px solid var(--border);padding-top:8px;margin-top:8px">
      <b>${esc(f.name)}</b> <span class="tag">${esc(f.family)}</span> <span class="tag teal">已入库</span>
      <div class="sub" style="margin:4px 0">${f.file_count} 个文件 · ${f.size_kb} KB · 推荐水模型 <b>${esc(f.water)}</b></div>
      <div class="sub" style="margin:4px 0"><b>配体参数：</b>${esc(f.ligand)}</div>
      <div class="sub" style="margin:4px 0">${esc(f.note)}</div>
      <div class="sub mono" style="margin:4px 0;font-size:10px;word-break:break-all">${esc(f.dir)}</div>
      <a class="btn sm" style="margin:2px 4px 0 0" href="${esc(f.source_url)}" target="_blank" rel="noopener">原始来源 ↗</a>
    </div>`).join('');
  const rows=[['em.mdp','能量最小化','steep · emtol 1000 · 50000 步'],
              ['nvt.mdp','NVT 平衡','dt 0.002 ps · V-rescale · 50000 步'],
              ['npt.mdp','NPT 平衡','dt 0.002 ps · Parrinello-Rahman · 50000 步'],
              ['md.mdp','生产 MD','dt 0.002 ps · nsteps 50000000 = 100 ns']];
  document.getElementById('atomisticMdpTable').innerHTML=`<thead><tr><th>文件</th><th>用途</th><th>关键参数</th><th>下载</th></tr></thead><tbody>${
    rows.map(r=>`<tr><td class="mono">${r[0]}</td><td>${r[1]}</td><td class="mono">${r[2]}</td><td><a href="${d.mdp_dir}/${r[0]}" download>下载</a></td></tr>`).join('')
  }</tbody>`;
}

/* ---------------- 3D interactive viewer ---------------- */
const VIEWER_FORMS = (typeof E5_VIEWER_MANIFEST !== 'undefined') ? E5_VIEWER_MANIFEST.slice() : [];
const VIEWER_STATE = {viewer:null, current:null, loaded:{}, loading:null, ready:false};

const VIEWER_META = {
  '9IM3': {label:'9IM3 · 头对头双六聚体（核心）', method:'冷冻电镜 · 3.31 Å', chains:12,
           note:'E5 双六聚体包围 dsDNA；蓝/橙为两个六聚体。ZBD 内壁正电残基构成 DNA 结合通道。'},
  '9ILY': {label:'9ILY · Apo 六聚体', method:'冷冻电镜 · 3.33 Å', chains:6,
           note:'无配体 apo 状态，可作为双六聚体装配前的基线构象。'},
  '9ILZ': {label:'9ILZ · E5–ssDNA 复合物', method:'冷冻电镜 · 2.95 Å', chains:7,
           note:'黄色为 ssDNA 链 X；ATP 结合驱动六聚体沿 ssDNA 转位。'},
  '9IM1': {label:'9IM1 · ATP 中间态', method:'冷冻电镜 · ~3 Å', chains:7,
           note:'捕捉 ATP 循环中间态；核苷酸结合口袋可用于构象分析。'},
  '9IM2': {label:'9IM2 · ATP 循环另一中间态', method:'冷冻电镜 · ~3 Å', chains:7,
           note:'与 9IM1 对比观察 ATPase 结构域的开合变化。'},
  '9IM0': {label:'9IM0 · 引物酶 / 锌指域聚焦', method:'冷冻电镜 · 2.95 Å', chains:3,
           note:'聚焦引物酶与锌结合域的局部复合物，适合观察局部口袋。'},
  '8XJ7': {label:'8XJ7 · 全长自抑制 E5/DNA（新增）', method:'冷冻电镜 · 2.74 Å', chains:7,
           note:'Cell Discov 2024：AEP 域堵住中央通道，体外解旋活性被自身抑制；黄色为 DNA。'},
  '8XJ8': {label:'8XJ8 · 截短激活态 E5_ΔN/DNA（新增）', method:'冷冻电镜 · 2.67 Å', chains:7,
           note:'Cell Discov 2024：去除 N 端后恢复叉状 DNA 解旋活性，可与 8XJ7 直接对照。'},
};

const CHAIN_PALETTE = ['#2563eb','#ea580c','#0891b2','#9333ea','#16a34a','#e11d48',
                       '#ca8a04','#0d9488','#7c3aed','#65a30d','#be185d','#475569'];

function viewerStatus(msg){
  const el=document.getElementById('viewerStatus');
  if(el) el.textContent='状态：'+msg;
}
function viewerLoading(on){
  document.getElementById('viewerLoading')?.classList.toggle('show',!!on);
}

function viewerColorForChain(id, chain, groups){
  if(id==='9IM3'){
    const a=groups[0]||[], b=groups[1]||[];
    if(a.includes(chain)) return '#2563eb';
    if(b.includes(chain)) return '#ea580c';
  }
  const idx=CHAIN_PALETTE.indexOf(chain);
  return CHAIN_PALETTE[(idx>=0?idx:chain.charCodeAt(0))%CHAIN_PALETTE.length];
}

function renderViewerInfo(rec){
  const meta=VIEWER_META[rec.id]||{};
  const keyText=Object.entries(rec.key_hits||{}).map(([c,r])=>`${c}:${r.join('/')}`).join('  ')||'—';
  const items=[
    ['形态',meta.label||rec.id],
    ['数据来源','RCSB PDB mmCIF · 全原子'],
    ['实验 / 分辨度',meta.method||'—'],
    ['原子数',rec.atoms.toLocaleString()+' 个重原子'],
    ['关键残基命中',keyText],
    ['结构说明',meta.note||'—'],
  ];
  document.getElementById('viewerInfo').innerHTML=items.map(([k,v])=>
    `<div class="vi"><b>${k}</b><span>${v}</span></div>`).join('');
  const legs=[];
  if(rec.id==='9IM3'){
    legs.push('<span class="lg"><i class="sw" style="background:#2563eb"></i>六聚体 1</span>');
    legs.push('<span class="lg"><i class="sw" style="background:#ea580c"></i>六聚体 2</span>');
  } else {
    legs.push('<span class="lg"><i class="sw" style="background:#2563eb"></i>蛋白链</span>');
  }
  if((rec.na||[]).length) legs.push('<span class="lg"><i class="sw" style="background:#eab308"></i>ssDNA</span>');
  if(Object.keys(rec.key_hits||{}).length) legs.push('<span class="lg"><i class="sw" style="background:#db2777"></i>关键残基</span>');
  document.getElementById('viewerLegend').innerHTML=legs.join('');
}

function paintViewerModel(rec){
  const v=VIEWER_STATE.viewer;
  if(!v||!rec) return;
  v.clear();
  const styleName=document.getElementById('viewerStyle').value;
  const colorMode=document.getElementById('viewerColor').value;
  const showKey=document.getElementById('viewerKey').checked;
  const showLigand=document.getElementById('viewerLigand').checked;
  const spin=document.getElementById('viewerSpin').checked;

  const model=v.addModel(window.E5_MODELS[rec.id],'pdb');
  const allChains=[...new Set((rec.groups||[]).flat().concat(rec.na||[]))];
  const proteinChains=allChains.filter(c=>!(rec.na||[]).includes(c));

  const atomStyle=(color)=>{
    if(styleName==='stick') return {stick:{color:color,radius:0.18}};
    if(styleName==='sphere') return {sphere:{color:color,scale:0.85}};
    if(styleName==='line') return {line:{color:color}};
    if(styleName==='backbone') return {line:{color:color},stick:{color:color,radius:0.10},cartoon:{color:color,style:'trace',ribbonThickness:0.15,ribbonWidth:0.3}};
    return {cartoon:{color:color,style:'trace',ribbonThickness:0.35,ribbonWidth:0.9}};
  };

  const applyStyle=(sel,color)=>{
    if(colorMode==='chain'){
      v.setStyle(sel,atomStyle((sel.chain&&(rec.na||[]).includes(sel.chain))
        ?'#eab308':viewerColorForChain(rec.id,sel.chain||'A',rec.groups||[])));
    } else if(colorMode==='ss'){
      if(styleName==='cartoon'||styleName==='backbone'){
        v.setStyle({...sel,ss:'h'},atomStyle('#e11d48'));
        v.setStyle({...sel,ss:'s'},atomStyle('#2563eb'));
        v.setStyle({...sel,ss:'c'},atomStyle('#94a3b8'));
      } else v.setStyle(sel,atomStyle('#7c3aed'));
    } else if(colorMode==='element'){
      const cols={C:'#94a3b8',N:'#2563eb',O:'#dc2626',S:'#eab308',P:'#ea580c',
                  MG:'#16a34a',ZN:'#9333ea',FE:'#ea580c'};
      Object.entries(cols).forEach(([el,col])=>v.setStyle({...sel,elem:el},atomStyle(col)));
    } else {
      v.setStyle(sel,atomStyle('#2563eb'));
    }
  };

  if(colorMode==='chain'){
    allChains.forEach(c=>applyStyle({chain:c}));
  } else if(colorMode==='ss'){
    applyStyle({},'');
  } else if(colorMode==='element'){
    applyStyle({},'');
  } else if(colorMode==='spectrum'){
    // Keep atom-level coloring: per-chain baseline, then spectrum on CA atoms.
    allChains.forEach(c=>v.setStyle({chain:c},atomStyle('#2563eb')));
    (model?.atoms||[]).forEach(a=>{
      if(a.atom!=='CA') return;
      v.addStyle({serial:a.serial},atomStyle('hsl('+Math.round((a.resi%360))+',70%,48%)'));
    });
  }

  // HETATM ligands (ATP / ADP / MG / ZN) as distinct sticks.
  if(showLigand){
    v.addStyle({hetflag:true}, {stick:{color:'#f59e0b',radius:0.32},sphere:{color:'#f59e0b',scale:0.45}});
  } else {
    v.setStyle({hetflag:true}, {});
  }

  // Key residues: stick + magenta, using exact chain/residue hits from the CIF.
  if(showKey){
    Object.entries(rec.key_hits||{}).forEach(([chain,resis])=>{
      v.addStyle({chain:chain,resi:resis}, {stick:{color:'#db2777',radius:0.42}});
    });
  }

  v.zoomTo();
  v.render();
  v.spin(spin);
  viewerStatus('已渲染 '+rec.id+' · '+rec.atoms.toLocaleString()+' 原子');
}

function loadViewerForm(id){
  const rec=VIEWER_FORMS.find(x=>x.id===id);
  if(!rec) return;
  if(!document.getElementById('viewer3d')) return;
  if(VIEWER_STATE.current===id && VIEWER_STATE.loaded[id]){
    paintViewerModel(rec); return;
  }
  const finish=()=>{
    VIEWER_STATE.loaded[id]=true;
    VIEWER_STATE.current=id;
    renderViewerInfo(rec);
    paintViewerModel(rec);
    viewerLoading(false);
    VIEWER_STATE.loading=null;
  };
  if(VIEWER_STATE.loaded[id]){ finish(); return; }

  if(VIEWER_STATE.loading===id){ return; }
  VIEWER_STATE.loading=id;
  viewerLoading(true);
  viewerStatus('加载 '+id+' 结构数据…');
  const s=document.createElement('script');
  s.src=rec.file;
  s.onload=finish;
  s.onerror=()=>{
    viewerLoading(false);
    viewerStatus('加载失败：'+rec.file);
    VIEWER_STATE.loading=null;
  };
  document.head.appendChild(s);
}

function initViewer(){
  if(VIEWER_STATE.ready) return;
  if(typeof $3Dmol==='undefined'){ viewerStatus('3Dmol.js 未加载'); return; }
  const sel=document.getElementById('viewerForm');
  if(!sel) return;
  sel.innerHTML=VIEWER_FORMS.map(r=>
    `<option value="${r.id}">${(VIEWER_META[r.id]||{}).label||r.id} · ${r.atoms.toLocaleString()} 原子</option>`
  ).join('') || '<option value="">查看器数据未加载</option>';
  if(!VIEWER_FORMS.length){ viewerStatus('查看器数据未加载'); return; }

  try{
    VIEWER_STATE.viewer=$3Dmol.createViewer('viewer3d',{backgroundColor:'#ffffff',antialias:true});
  }catch(e){ viewerStatus('WebGL 初始化失败：'+e.message); return; }

  sel.addEventListener('change',()=>loadViewerForm(sel.value));
  ['viewerStyle','viewerColor'].forEach(id=>document.getElementById(id).addEventListener('change',()=>{
    const rec=VIEWER_FORMS.find(x=>x.id===VIEWER_STATE.current); if(rec) paintViewerModel(rec);
  }));
  ['viewerKey','viewerLigand','viewerSpin'].forEach(id=>document.getElementById(id).addEventListener('change',()=>{
    const rec=VIEWER_FORMS.find(x=>x.id===VIEWER_STATE.current); if(rec) paintViewerModel(rec);
  }));
  document.getElementById('viewerReset').addEventListener('click',()=>{
    const rec=VIEWER_FORMS.find(x=>x.id===VIEWER_STATE.current);
    if(rec){ paintViewerModel(rec); }
  });
  document.getElementById('viewerFullscreen').addEventListener('click',()=>{
    const card=document.getElementById('viewerCard');
    if(document.fullscreenElement){ document.exitFullscreen(); }
    else if(card.requestFullscreen){ card.requestFullscreen(); }
  });
  document.addEventListener('fullscreenchange',()=>{
    setTimeout(()=>VIEWER_STATE.viewer?.resize(),120);
  });
  VIEWER_STATE.ready=true;
  loadViewerForm(sel.value);
}

/* ---------------- Docking (demo only) ---------------- */
let dockingRows=[];
function renderDocking(){
  const f=document.getElementById('siteFilter').value;
  let rows=LIGANDS.map((l,i)=>({name:l.name,site:i%2?'ATP位点':'DNA通道',score:DEMO_SCORES[i%DEMO_SCORES.length]}));
  if(f) rows=rows.filter(r=>r.site===f);
  dockingRows=rows;
  if(!rows.length && f==='PPI界面'){
    document.getElementById('dockingBody').innerHTML='<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:22px">聚合酶-E5 界面为 Nature 2026 提出的候选阻断路径，本平台尚未建立网格盒与 3D 占位演示，不提供示例分数。可在任务中心生成脚本后自行定义盒中心。</td></tr>';
    return;
  }
  document.getElementById('dockingBody').innerHTML=rows.map((r,i)=>`
    <tr><td>${i+1}</td><td><strong>${r.name}</strong></td><td><span class="tag ${r.site==='DNA通道'?'teal':''}">${r.site}</span></td>
    <td class="mono num">${r.score.toFixed(1)}</td>
    <td><button class="dock-link" data-i="${i}" title="打开 3D 空间占位演示">查看 3D 占位 ▸</button></td></tr>`).join('');
  document.querySelectorAll('#dockingBody .dock-link').forEach(b=>{
    b.addEventListener('click',()=>openDocking3D(dockingRows[+b.dataset.i]));
  });
}
document.getElementById('siteFilter').addEventListener('change',renderDocking);

/* ---- 3D occupancy demo modal ---- */
const DOCK_DEMO = (typeof E5_DOCK_DEMO!=='undefined') ? E5_DOCK_DEMO : null;
const DOCK_STATE={viewer:null,open:false,row:null,site:null,focus:null};

function renderDockAnnotations(site){
  const anns=(site.annotations||[]).filter(a=>a.in_pocket);
  const cats=[...new Set(anns.map(a=>a.cat))];
  const cnt=document.getElementById('dockAnnCount');
  if(cnt) cnt.textContent=anns.length+' 个 / '+cats.length+' 类';
  const list=document.getElementById('dockAnnList');
  if(list){
    list.innerHTML=anns.map(a=>{
      const d=Math.min.apply(null,a.chains.map(x=>x.dist));
      const chains=a.pocket_chains.join('/');
      return `<button class="ann-item" data-label="${a.label}" title="点击在 3D 中定位 ${a.label}">`
        +`<div class="ann-top"><span class="ann-label">${a.label}</span>`
        +`<span class="ann-cat" style="background:${a.color}">${a.cat}</span>`
        +`<span class="ann-dist">${chains} · ${d} Å</span></div>`
        +`<div class="ann-note">${a.note}</div>`
        +`<div class="ann-quote">“${a.quote}”</div>`
        +`<div class="ann-src">${a.source}</div></button>`;
    }).join('')||'<div class="ann-note">该位点没有文献明确点名的残基。</div>';
    document.querySelectorAll('#dockAnnList .ann-item').forEach(btn=>{
      btn.addEventListener('click',()=>{
        const label=btn.dataset.label;
        const a=anns.find(x=>x.label===label);
        DOCK_STATE.focus=(DOCK_STATE.focus===label)?null:label;
        document.querySelectorAll('#dockAnnList .ann-item').forEach(x=>{
          x.classList.toggle('focus',x.dataset.label===DOCK_STATE.focus);
        });
        paintDocking3D();
        if(DOCK_STATE.focus&&a&&a.pocket_chains.length&&DOCK_STATE.viewer){
          try{ DOCK_STATE.viewer.zoomTo({resi:a.resi,chain:a.pocket_chains[0]}); }
          catch(e){ DOCK_STATE.viewer.zoomTo(); }
          DOCK_STATE.viewer.render();
        }
      });
    });
  }
  const src=document.getElementById('dockAnnSource');
  if(src) src.innerHTML='来源：'+site.paper+'<br>仅列出盒中心 '+site.radius+
    ' Å 内、论文明确点名的残基；距离为侧链最近原子到盒中心。点击条目可在 3D 中定位。';
}

function openDocking3D(row){
  if(!row||!DOCK_DEMO){ alert('3D 占位演示数据未加载'); return; }
  const site=DOCK_DEMO.sites[row.site];
  if(!site){ alert('位点数据缺失：'+row.site); return; }
  DOCK_STATE.row=row; DOCK_STATE.site=site; DOCK_STATE.focus=null;
  renderDockAnnotations(site);
  const modal=document.getElementById('dockModal');
  modal.style.display='flex';
  DOCK_STATE.open=true;
  document.getElementById('dockModalSub').textContent=
    `${row.name} · ${row.site} · 示例结合能 ${row.score.toFixed(1)} kcal/mol（占位值，非计算）`;
  document.getElementById('dockDisclaimer').textContent='⚠ '+DOCK_DEMO.disclaimer+
    ' 盒中心来源：'+site.evidence+'。'+site.note;
  const info=[
    ['位点',row.site],['受体 / 结构',site.receptor+' · 9ILZ 2.95 Å'],
    ['盒中心 (Å)',site.center.map(x=>x.toFixed(2)).join(', ')],
    ['网格盒尺寸 (Å)',site.box.join(' × ')],
    ['口袋残基',site.residue_count+' 个（中心 '+site.radius+' Å 内）'],
    ['文献注释残基',(site.annotations||[]).filter(a=>a.in_pocket).length+' 个 · 按功能分色，点击列表定位'],
    ['配体构象','PubChem SDF 经 RDKit 嵌入 3D → 质心平移至盒中心'],
  ];
  document.getElementById('dockInfo').innerHTML=info.map(([k,v])=>
    `<div class="vi"><b>${k}</b><span>${v}</span></div>`).join('');

  if(!DOCK_STATE.viewer){
    if(typeof $3Dmol==='undefined'){ alert('3Dmol.js 未加载'); return; }
    try{ DOCK_STATE.viewer=$3Dmol.createViewer('dockViewer',{backgroundColor:'#ffffff',antialias:true}); }
    catch(e){ alert('WebGL 初始化失败：'+e.message); return; }
    ['dockShowPocket','dockShowKey','dockShowLabels','dockShowBox','dockShowLigand','dockSpin',
     'dockStyle'].forEach(id=>document.getElementById(id).addEventListener('change',paintDocking3D));
    document.getElementById('dockReset').addEventListener('click',paintDocking3D);
  }
  setTimeout(paintDocking3D,30);
}

function paintDocking3D(){
  const v=DOCK_STATE.viewer, site=DOCK_STATE.site, row=DOCK_STATE.row;
  if(!v||!site||!row) return;
  v.clear();
  const showPocket=document.getElementById('dockShowPocket').checked;
  const showKey=document.getElementById('dockShowKey').checked;
  const showBox=document.getElementById('dockShowBox').checked;
  const showLig=document.getElementById('dockShowLigand').checked;
  const spin=document.getElementById('dockSpin').checked;
  const ligStyle=document.getElementById('dockStyle').value;
  const c={x:site.center[0],y:site.center[1],z:site.center[2]};

  if(showPocket){
    const pm=v.addModel(site.pdb,'pdb');
    const pst={cartoon:{color:'#cbd5e1',style:'trace',ribbonThickness:0.22,ribbonWidth:0.5},stick:{color:'#cbd5e1',radius:0.12}};
    if(pm&&pm.setStyle) pm.setStyle({},pst); else v.setStyle({},pst);
  }
  if(showKey){
    // 只高亮论文明确点名、且确实落在口袋内的残基，按功能类别分色。
    (site.annotations||[]).filter(a=>a.in_pocket).forEach(a=>{
      const focused=DOCK_STATE.focus===a.label;
      const st=focused
        ? {sphere:{color:a.color,scale:0.62},stick:{color:a.color,radius:0.6}}
        : {stick:{color:a.color,radius:0.4},sphere:{color:a.color,scale:0.26}};
      a.pocket_chains.forEach(ch=>{
        const sel={resi:a.resi,chain:ch};
        if(a.resn==='MG') sel.resn='MG';
        v.addStyle(sel,st);
      });
    });
    // R249 是平台选的地标，论文未单独注释，用灰色区分，避免误认为文献结论。
    if(row.site==='DNA通道') v.addStyle({resi:249},{stick:{color:'#64748b',radius:0.32}});
    // 共晶核苷酸作为真实地标。
    if(row.site==='ATP位点') v.addStyle({resn:'ATP',chain:'B'},
      {stick:{color:'#db2777',radius:0.4},sphere:{color:'#db2777',scale:0.28}});
  }
  if(document.getElementById('dockShowLabels').checked){
    (site.annotations||[]).filter(a=>a.in_pocket).forEach(a=>{
      a.pocket_chains.forEach(ch=>{
        v.addResLabels({resi:a.resi,chain:ch},
          {fontSize:11,color:'#0f172a',showBackground:true,
           backgroundColor:'#ffffff',backgroundOpacity:0.85,inFront:true});
      });
    });
  }
  if(showBox){
    // 3Dmol 的 addBox 是屏幕边框 API；真实 3D 网格盒用 12 条 cylinder 画线框。
    const hx=site.box[0]/2, hy=site.box[1]/2, hz=site.box[2]/2;
    const p=(sx,sy,sz)=>({x:c.x+sx*hx,y:c.y+sy*hy,z:c.z+sz*hz});
    const corners=[p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1),
                   p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)];
    [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b])=>{
      v.addCylinder({start:corners[a],end:corners[b],radius:0.35,color:'#0f766e'});
    });
  }
  if(showLig){
    const variants=DOCK_DEMO.ligands[row.name];
    const sdf=variants&&variants[row.site];
    if(sdf){
      // Coordinates are already translated to the pocket center in Python.
      const lm=v.addModel(sdf,'sdf');
      const st=ligStyle==='sphere'
        ? {sphere:{scale:0.75,color:'#f59e0b'},stick:{radius:0.28,color:'#f59e0b'}}
        : {stick:{radius:0.42,color:'#f59e0b'},sphere:{scale:0.42,color:'#f59e0b'}};
      if(lm&&lm.setStyle) lm.setStyle({},st); else v.setStyle({hetflag:true},st);
    }
  }
  if(!DOCK_STATE.focus) v.zoomTo();
  v.render(); v.spin(spin);
}

function closeDocking3D(){
  const modal=document.getElementById('dockModal');
  if(modal) modal.style.display='none';
  DOCK_STATE.open=false; DOCK_STATE.focus=null;
  if(DOCK_STATE.viewer) DOCK_STATE.viewer.spin(false);
}
document.getElementById('dockModalClose').addEventListener('click',closeDocking3D);
document.getElementById('dockModal').addEventListener('click',e=>{
  if(e.target.id==='dockModal') closeDocking3D();
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&DOCK_STATE.open) closeDocking3D(); });

function copyText(id){
  const t=document.getElementById(id).textContent;
  navigator.clipboard?.writeText(t).then(()=>alert('已复制到剪贴板')).catch(()=>alert('复制失败，请手动选择文本'));
}

/* ---------------- Task scripts ---------------- */
function genDockingScript(){
  const rec=document.getElementById('taskReceptor').value;
  const site=document.getElementById('taskSite').value;
  const exh=document.getElementById('taskExh').value||'16';
  const out=document.getElementById('taskOut').value||'data/results/docking';
  const center=site==='DNA'
    ? '# DNA 通道：以 9IM3 / 9ILZ 中 R249/K286/K315/K317 侧链几何中心为 box_center（Sci Adv 2024）\n# 用 PyMOL: select site, resi 249+286+315+317; get_center\nBOX_CENTER="X Y Z"\nBOX_SIZE="24 24 24"'
    : site==='ATP'
    ? '# ATP 位点：以 9ILZ / 8WH0 中 AMPPNP 配体几何中心为 box_center\n# 关键残基 K509/S510/N605/R619/R620/F630/D652（Cell Discov 2024）\n# Life 2025 在 8XJ6 坐标系报道网格中心 12.92/7.14/-39.96，勿直接套用到其它结构\n# 用 PyMOL: select lig, resn ANP; get_center\nBOX_CENTER="X Y Z"\nBOX_SIZE="20 20 20"'
    : '# PPI 界面：Nature 2026 提出 E5 引物酶域与 F8 thumb / A22 结合界面可药化\n# 该位点尚无公开标准网格参数，须先按 9NSP 结构自行定义盒中心\nBOX_CENTER="X Y Z"\nBOX_SIZE="24 24 24"';
  const script=`#!/usr/bin/env bash\n# E5-VS docking task - generated ${new Date().toISOString()}\nset -euo pipefail\nRECEPTOR="data/structures/${rec}.cif"\nOUTDIR="${out}"\nEXH=${exh}\n${center}\n\nmkdir -p "$OUTDIR"\n\n# 1) receptor: mmCIF -> PDBQT (MGLTools prepare_receptor4)\nprepare_receptor4.py -r "$RECEPTOR" -o "$OUTDIR/receptor.pdbqt" -A hydrogens\n\n# 2) ligands: SDF -> PDBQT\nfor sdf in data/ligands/*.sdf; do\n  name=$(basename "$sdf" .sdf)\n  obabel "$sdf" -O "$OUTDIR/$name.pdbqt" --gen3d 2>/dev/null || continue\n  echo "DOCKING $name"\n  vina --receptor "$OUTDIR/receptor.pdbqt" \\\n       --ligand "$OUTDIR/$name.pdbqt" \\\n       --center $BOX_CENTER --size $BOX_SIZE \\\n       --exhaustiveness $EXH \\\n       --out "$OUTDIR/${name}_out.pdbqt" \\\n       --log "$OUTDIR/${name}.log"\ndone\n\n# 3) collect scores into summary.csv (template - adjust to your Vina version)\necho "ligand,affinity_kcal_per_mol" > "$OUTDIR/summary.csv"\ngrep -h "Estimated Free Energy of Binding" "$OUTDIR"/*.log || true\n`;
  document.getElementById('taskOutput').textContent=script;
}

function genMDScript(){
  const complex=document.getElementById('mdComplex').value;
  const ns=Number(document.getElementById('mdTime').value)||100;
  const threads=document.getElementById('mdThreads').value||'12';
  const ffId=document.getElementById('mdForce').value||'martini2';
  const ff=(window.TASK_FF||[]).find(f=>f.id===ffId)||{name:ffId,version:'',role:'',dir:'data/forcefields',_res:'cg'};
  if(ff._res==='atomistic'){
    const steps=ns*500000; // dt = 0.002 ps
    const waterFlag=(ff.water||'tip3p').split(' / ')[0].toLowerCase();
    let warn='';
    if(ff.family==='CHARMM') warn+='# CHARMM36 的 mdp 需 force-switch：rvdw=1.2、rvdw-switch=1.0、DispCorr=no。\n';
    if(ffId==='charmm36-feb2026') warn+='# ⚠ 官方注明 type 2fd 拓扑需 GROMACS 2020+；学校 5.1.5 建议改用 charmm36-mar2019。\n';
    const script=`#!/usr/bin/env bash\n# E5-VS atomistic MD task - generated ${new Date().toISOString()}\n# complex: ${complex} | ${ns} ns | force field: ${ff.name} | water: ${ff.water}\n# PBS: #PBS -l nodes=1:ppn=${threads}   (学校集群 12 核/节点，CPU 作业)\n${warn}set -euo pipefail\n\nmodule load gromacs/5.1.5-intel2017 2>/dev/null || true\nMDP=data/forcefields/atomistic/mdp\nFFDIR=${ff.dir}\nOUT="data/results/md/${complex}_${ns}ns_${ffId}"\nmkdir -p "$OUT"\n\n# 0) 前置条件（必须自行完成，否则 grompp / pdb2gmx 一定失败）\n#    a) 把 ${ff.dir}/ 整个目录放进 GROMACS 的 share/gromacs/top，或设置 GMXDATA；\n#       pdb2gmx 只在该处查找 .ff，grompp 的 -I 只解决 grompp 自身的 include。\n#    b) 配体参数：${ff.ligand}\n#    c) 蛋白处理：gmx pdb2gmx -f protein.pdb -o processed.gro -p topol.top -ff ${ffId} -water ${waterFlag}\n#    d) 把配体 itp/top 合并进 topol.top，重建复合物坐标\n#    cp your_complex.gro "$OUT/complex.gro"\n#    cp your_complex.top "$OUT/topol.top"\n\n# 1) 能量最小化\ngmx grompp -f "$MDP/em.mdp" -c "$OUT/complex.gro" -p "$OUT/topol.top" \\\n  -o "$OUT/em.tpr" -maxwarn 2 -I "$FFDIR"\ngmx mdrun -deffnm "$OUT/em" -nt ${threads}\n\n# 2) NVT 平衡（dt 0.002 ps）\ngmx grompp -f "$MDP/nvt.mdp" -c "$OUT/em.gro" -p "$OUT/topol.top" \\\n  -o "$OUT/nvt.tpr" -maxwarn 2 -I "$FFDIR"\ngmx mdrun -deffnm "$OUT/nvt" -nt ${threads}\n\n# 3) NPT 平衡\ngmx grompp -f "$MDP/npt.mdp" -c "$OUT/nvt.gro" -p "$OUT/topol.top" \\\n  -o "$OUT/npt.tpr" -maxwarn 2 -I "$FFDIR"\ngmx mdrun -deffnm "$OUT/npt" -nt ${threads}\n\n# 4) 生产 MD：dt = 0.002 ps, nsteps = ${steps} (${ns} ns)\n#    md.mdp 原文 nsteps 为 50,000,000（100 ns）；按所选时长覆盖，不改原文件\nsed "s/^nsteps[[:space:]]*=.*/nsteps = ${steps}/" "$MDP/md.mdp" > "$OUT/md_run.mdp"\ngmx grompp -f "$OUT/md_run.mdp" -c "$OUT/npt.gro" -p "$OUT/topol.top" \\\n  -o "$OUT/md.tpr" -maxwarn 2 -I "$FFDIR"\ngmx mdrun -deffnm "$OUT/md" -nt ${threads} -cpt 15\n\n# 5) 后续：gmx_MMPBSA、RMSD/RMSF、氢键、通道半径\n`;
    document.getElementById('taskOutput').textContent=script;
    return;
  }
  const isM3=ffId==='martini3';
  const ffFlag=isM3?'martini3001':'martini22';
  const include=isM3?'martini3.ff/martini_v3.0.0.itp':'martini.itp';
  const steps=ns*50000; // data/forcefields/mdp/md.mdp: dt = 0.02 ps
  const script=`#!/usr/bin/env bash\n# E5-VS CG-MD task - generated ${new Date().toISOString()}\n# complex: ${complex} | ${ns} ns | force field: ${ff.name} ${ff.version} (martinize2 -ff ${ffFlag})\n# role: ${ff.role||'see forcefield library'}\n# PBS: #PBS -l nodes=1:ppn=${threads}   (学校集群 12 核/节点，CPU 作业)\nset -euo pipefail\n\n# 学校集群加载（本机无 gmx，不要在本地直接跑）\nmodule load gromacs/5.1.5-intel2017 2>/dev/null || true\nMDP=data/forcefields/mdp\nFFDIR=data/forcefields\nOUT="data/results/md/${complex}_${ns}ns_${ffId}"\nmkdir -p "$OUT"\n\n# 0) 输入：全原子复合物 PDB（由对接结果 + 9IM3/9ILZ 结构重建，需自行准备）\n#    cp your_complex.pdb "$OUT/complex.pdb"\n\n# 1) 全原子 -> 粗粒化；${ff.name}\nmartinize2 -f "$OUT/complex.pdb" -o "$OUT/topol.top" -x "$OUT/cg.gro" \\\n  -ff ${ffFlag} -p backbone -f elastic\n# 说明：DNA 不由 martinize2 处理，需手动在 topol.top 中 #include 对应 DNA itp：\n#   ${include} 与 ${isM3?'martini3.ff/martini_v2.1P-dna.itp':'martini2.ff/martini_v2.1-dna.itp'}\n# MARTINI 3 需 CHARMM36 映射；MARTINI 2 用本项目已验证的 martini22 参数。\n\n# 2) 建盒 + 溶剂化 + 加离子（water.gro 来自教程，未随力场库入库）\ngmx editconf -f "$OUT/cg.gro" -o "$OUT/box.gro" -d 1.2 -bt cubic\ngmx solvate -cp "$OUT/box.gro" -cs /path/to/martini_water.gro \\\n  -p "$OUT/topol.top" -o "$OUT/solv.gro"\ngmx grompp -f "$MDP/emin.mdp" -c "$OUT/solv.gro" -p "$OUT/topol.top" \\\n  -o "$OUT/emin.tpr" -maxwarn 2 -I "$FFDIR"\ngmx mdrun -deffnm "$OUT/emin" -nt ${threads}\n\n# 3) NVT / NPT（mdp 直接取力场库文件，勿另建 mdps/）\ngmx grompp -f "$MDP/eq.mdp" -c "$OUT/emin.gro" -p "$OUT/topol.top" \\\n  -o "$OUT/eq.tpr" -maxwarn 2 -I "$FFDIR"\ngmx mdrun -deffnm "$OUT/eq" -nt ${threads}\n\n# 4) 生产 MD：dt = 0.02 ps, nsteps = ${steps} (${ns} ns)\n#    md.mdp 原文 nsteps 为 5,000,000；按所选时长覆盖，不改力场库原文件\nsed "s/^nsteps[[:space:]]*=.*/nsteps = ${steps}/" "$MDP/md.mdp" > "$OUT/md_run.mdp"\ngmx grompp -f "$OUT/md_run.mdp" -c "$OUT/eq.gro" -p "$OUT/topol.top" \\\n  -o "$OUT/md.tpr" -maxwarn 2 -I "$FFDIR"\ngmx mdrun -deffnm "$OUT/md" -nt ${threads} -cpt 15\n\n# 5) 分析：RMSD/RMSF、氢键、通道半径、MM/PBSA（按体系自选）\n`;
  document.getElementById('taskOutput').textContent=script;
}

/* ---------------- Init ---------------- */
function init(){
  document.getElementById('taskReceptor').innerHTML=STRUCTURES.map(s=>`<option value="${s.id}">${s.id} · ${s.state} (${s.resolution||'—'} Å)</option>`).join('');
  // 任务中心力场选项直接来自力场库，避免两处数据不一致
  // 力场选项全部来自已入库数据（粗粒化 + 全原子），与力场库严格同步
  const cg=(window.FF_DATA?.forcefields||[]).map(f=>({...f,_res:'cg'}));
  const atom=(window.ATOMISTIC_FF?.forcefields||[]).map(f=>({...f,_res:'atomistic'}));
  const all=[...cg,...atom];
  window.TASK_FF=all;
  const ffSel=document.getElementById('mdForce');
  const cgOpts=cg.map(f=>`<option value="${f.id}">${f.name}（${f.version||''}）${f.id==='martini2'?' — 项目实际使用':''}</option>`).join('');
  const atomOpts=atom.map(f=>`<option value="${f.id}">${f.name} · ${f.water}</option>`).join('');
  ffSel.innerHTML=`<optgroup label="粗粒化（已入库）">${cgOpts}</optgroup><optgroup label="全原子（已入库）">${atomOpts}</optgroup>`;
  const syncNote=document.getElementById('mdForceNote');
  if(syncNote){
    const describe=f=>f
      ? `当前力场：${f.name} · ${f._res==='atomistic'?(f.note+'；配体参数：'+f.ligand):(f.role+'；切换会同步改变 martinize2 参数与 itp 引用')}。粗粒化与全原子不可混用。`
      : '力场库数据未加载，任务中心无法选择力场。';
    syncNote.textContent=describe(all[0]);
    ffSel.addEventListener('change',()=>syncNote.textContent=describe(all.find(x=>x.id===ffSel.value)));
  }
  renderStructures();
  renderLigands();
  renderForcefields();
  renderAtomisticFF();
  renderOtherFF();
  renderDocking();
}
init();
