#!/usr/bin/env bash
# s2_run.sh — S2 dsDNA 装载（一键）：生成 60 bp dsDNA → 合并进 9IM3 拓扑 →
#   把 dsDNA 沿 Z 轴塞进 ZBD 通道 → 溶剂化/加离子 → 建 HEX_A/HEX_B/DNA 分组 →
#   min → eq(POSRES) → SMD(沿 Z 把 DNA 拉出通道) → 取帧 → 每窗口 umbrella → gmx wham
#
# 贴合两条官方教程：
#   - Martini 3「Proteins in Solution」：martinize2 / solvate / genion / -DPOSRES
#   - GROMACS「Umbrella Sampling」：SMD 生成路径 → trjconv 取帧 → umbrella 窗口 → wham
#
# 用法：  bash scripts/s2_run.sh
# 前置：  先跑 01_martinize.sh（生成 work/cg_9IM3.pdb / work/topol_9IM3.top）
#         python 环境装了 dna-itp（scripts/02_dna.sh 会用）
# 注意：  S2 的正电荷 ZBD 通道抓 DNA 建议用极性水(PW)；见顶部 WATER 变量与 README §7。
set -e
cd "$(dirname "$0")/.."

# ---------- 配置 ----------
SYS=9IM3_dna                 # S2 体系名（区别于 S3 的 9IM3）
PROT_PDB=work/cg_9IM3.pdb
TOP_SRC=work/topol_9IM3.top
DNA_ITP=work/dna/dsdna.itp
DNA_PDB=work/dna/dsdna.pdb
WORK=work/$SYS
WATER=${WATER:-water.gro}    # 极性水请改：WATER=water_polarizable.gro 重跑（并改 mdp 见 README §7）
WBOX=22; LBOX=32             # 矩形盒 X=Y=22, Z=32 nm（与 03_build.sh 一致；DNA 长 ~20 nm 需此余量）
NWIN=24                      # 伞形窗口数

mkdir -p "$WORK"
[ -f "$PROT_PDB" ] || { echo "[error] 先跑 01_martinize.sh 生成 $PROT_PDB"; exit 1; }
[ -f "$TOP_SRC" ]  || { echo "[error] 先跑 01_martinize.sh 生成 $TOP_SRC"; exit 1; }
[ -f "$WATER" ]    || { echo "[error] 缺少 $WATER（Martini 3 教程提供的 10 nm 水盒）"; exit 1; }

# ---------- 1) 确保 dsDNA 已建 ----------
if [ ! -f "$DNA_PDB" ] || [ ! -f "$DNA_ITP" ]; then
  echo "== 1) 生成 dsDNA（调用 02_dna.sh）=="
  bash scripts/02_dna.sh
fi

# ---------- 2) 合并 CG 结构：蛋白 + dsDNA（DNA 沿 Z、中心置于 ZBD 通道）----------
echo "== 2) 合并 9IM3 + dsDNA（DNA 沿 Z 轴置于盒心）=="
python3 - <<'PY'
# 固定路径（与脚本顶部配置一致）
prot = "work/cg_9IM3.pdb"
dna  = "work/dna/dsdna.pdb"
out  = "work/9IM3_dna/cg_combined.pdb"
# 盒心（与 03_build.sh 的 editconf -c -box 22 22 32 一致）
CX, CY, CZ = 11.0, 11.0, 16.0

def read_atoms(path):
    atoms=[]
    for line in open(path):
        if line.startswith("ATOM") or line.startswith("HETATM"):
            x=float(line[30:38]); y=float(line[38:46]); z=float(line[46:54])
            atoms.append((line, x, y, z))
    return atoms

pa = read_atoms(prot)
da = read_atoms(dna)
n = len(da)
cx=sum(a[1] for a in da)/n; cy=sum(a[2] for a in da)/n; cz=sum(a[3] for a in da)/n
tx, ty, tz = CX-cx, CY-cy, CZ-cz

with open(out, "w") as f:
    idx=1
    for line, x, y, z in pa:
        newline = line[:6] + ("%5d"%idx) + line[11:30] + ("%8.3f%8.3f%8.3f"%(x,y,z)) + line[54:]
        f.write(newline); idx+=1
    for line, x, y, z in da:
        nx, ny, nz = x+tx, y+ty, z+tz
        # 把 DNA 链 ID 标成 Z，便于后面 awk 单独成组
        newline = line[:6] + ("%5d"%idx) + line[11:21] + "Z" + line[22:30] + ("%8.3f%8.3f%8.3f"%(nx,ny,nz)) + line[54:]
        f.write(newline); idx+=1
    f.write("END\n")
print("wrote", out, "with", idx-1, "atoms")
PY

# ---------- 2b) 加盒子并居中 ----------
gmx editconf -f "$WORK/cg_combined.pdb" -o "$WORK/box.gro" -c -box $WBOX $WBOX $LBOX

# ---------- 3) 合并拓扑：在 [ system ] 前 #include dsdna.itp，并在 [ molecules ] 加 DNA 1 ----------
DNA_INC=$(realpath "$DNA_ITP")
echo "== 3) 合并拓扑（引用 $DNA_INC）=="
awk -v inc="$DNA_INC" '
  /^[ \t]*\[[ \t]*system[ \t]*\]/ { print "#include \"" inc "\""; print; next }
  { print }
' "$TOP_SRC" > "$WORK/topol_${SYS}.top"
echo "DNA 1" >> "$WORK/topol_${SYS}.top"     # 追加到 [ molecules ] 末尾（grompp 接受）
TOP="work/${SYS}/topol_${SYS}.top"
echo "   拓扑：$TOP"

# ---------- 4) 溶剂化 + 加离子（Martini 教程写法）----------
echo "== 4) 溶剂化（$WATER）+ 加离子 =="
gmx solvate -cp "$WORK/box.gro" -cs "$WATER" -o "$WORK/solv.gro" -p "$TOP" -nice 0
gmx grompp -f mdp/emin.mdp -c "$WORK/solv.gro" -p "$TOP" -o "$WORK/ions.tpr" -maxwarn 1
gmx genion -s "$WORK/ions.tpr" -p "$TOP" \
           -o "$WORK/solv_ions.gro" -pname NA -nname CL -neut -conc 0.15
# 可选：补 Mg2+（酶活必需）：... -gname MG -conc 0.01

# ---------- 5) 建索引分组（HEX_A / HEX_B / DNA / SYSTEM）----------
echo "== 5) 建索引分组 =="
# 从合并后的 PDB 用固定列解析（PDB 是定宽格式，不能用空格切分）：
#   链 ID 在列 22（1-indexed），原子序号在列 7-11。DNA 链已标为 Z。
awk '
  substr($0,1,4)=="ATOM" || substr($0,1,6)=="HETATM" {
    ch=substr($0,22,1); idx=substr($0,7,5)+0
    if (ch=="Z") { dna[++nd]=idx }
    else {
      if (!(ch in rank)) rank[ch]=++nr
      r=rank[ch]
      if (r<=6) a[++na]=idx; else b[++nb]=idx
    }
  }
  END {
    printf "[ HEX_A ]\n"; for(i=1;i<=na;i++) printf "%d ", a[i]; print ""
    printf "[ HEX_B ]\n"; for(i=1;i<=nb;i++) printf "%d ", b[i]; print ""
    printf "[ DNA ]\n";    for(i=1;i<=nd;i++) printf "%d ", dna[i]; print ""
    printf "[ SYSTEM ]\n"; for(i=1;i<=na;i++) printf "%d ", a[i]; for(i=1;i<=nb;i++) printf "%d ", b[i]; for(i=1;i<=nd;i++) printf "%d ", dna[i]; print ""
  }
' "$WORK/cg_combined.pdb" > "$WORK/index.ndx"
NDX="$WORK/index.ndx"
CONF="$WORK/solv_ions.gro"

# ---------- 6) 能量最小化 ----------
echo "== 6) minimization =="
gmx grompp -f mdp/emin.mdp -c "$CONF" -p "$TOP" -o "$WORK/em.tpr" -maxwarn 1
gmx mdrun -v -deffnm "$WORK/em" -ntmpi 1 -nt 8

# ---------- 7) 平衡（开 -DPOSRES，教程：grompp -r em.gro）----------
echo "== 7) equilibration (position-restrained) =="
gmx grompp -f mdp/eq.mdp -c "$WORK/em.gro" -r "$WORK/em.gro" -p "$TOP" -n "$NDX" \
           -o "$WORK/eq.tpr" -maxwarn 2
gmx mdrun -v -deffnm "$WORK/eq" -ntmpi 1 -nt 8

# ---------- 8) 恒速拉拽 SMD：把 dsDNA 沿 Z 轴拉出通道（生成解离/解装载路径）----------
echo "== 8) steered MD（沿 Z 把 DNA 拉出 ZBD 通道）=="
gmx grompp -f mdp/smd_dna.mdp -c "$WORK/eq.gro" -p "$TOP" -n "$NDX" \
           -o "$WORK/smd.tpr" -maxwarn 2
gmx mdrun -v -deffnm "$WORK/smd" -pf "$WORK/smd_pullf.xvg" -px "$WORK/smd_pullx.xvg" \
          -ntmpi 1 -nt 8

# ---------- 9) 从 SMD 轨迹按目标距离取窗口初构 ----------
D0=$(awk '!/^[#@]/{print $2; exit}' "$WORK/smd_pullx.xvg")
D_MAX=$(awk '!/^[#@]/{d=$2} END{print d}' "$WORK/smd_pullx.xvg")
echo "== 9) 提取 $NWIN 个窗口初构（SMD 距离范围 ${D0} -> ${D_MAX} nm）=="
i=0
while awk -v n="$NWIN" -v i="$i" 'BEGIN{exit !(i<n)}'; do
  D=$(awk -v d0="$D0" -v dmax="$D_MAX" -v n="$NWIN" -v i="$i" \
        'BEGIN{printf "%.3f", d0 + (dmax-d0)*i/(n-1)}')
  T=$(awk -v D="$D" '
    !/^[#@]/{
      diff=$2-D; if(diff<0) diff=-diff;
      if(NR==1 || diff<best){best=diff; t=$1}
    }
    END{print t}' "$WORK/smd_pullx.xvg")
  gmx trjconv -f "$WORK/smd.xtc" -s "$WORK/smd.tpr" -n "$NDX" \
              -o "$WORK/win_${i}.gro" -b "$T" -e "$T" -quiet
  sed "s/^pull-coord1-init .*/pull-coord1-init = ${D}/" mdp/pull_dna.mdp > "$WORK/pull_${i}.mdp"
  echo "  window $i : target D=${D} nm (frame t=${T} ps)"
  i=$((i+1))
done

# ---------- 10) 每窗口 umbrella 受限 MD ----------
echo "== 10) 各窗口 umbrella 受限 MD =="
for ((i=0;i<NWIN;i++)); do
  [ -f "$WORK/win_${i}.gro" ] || continue
  gmx grompp -f "$WORK/pull_${i}.mdp" -c "$WORK/win_${i}.gro" -p "$TOP" -n "$NDX" \
             -o "$WORK/umbrella_${i}.tpr" -maxwarn 2
  gmx mdrun -v -deffnm "$WORK/umbrella_${i}" \
            -pf "$WORK/umb_pullf_${i}.xvg" -px "$WORK/umb_pullx_${i}.xvg" \
            -ntmpi 1 -nt 8
done

# ---------- 11) WHAM 合并 → 结合/解装载自由能面 ----------
echo "== 11) gmx wham -> 自由能面 =="
gmx wham -f "$WORK"/umbrella_*.tpr -o "$WORK/profile.xvg" -hist "$WORK/hist.xvg" -unit kJ

echo "完成。S2 自由能面：$WORK/profile.xvg"
echo "  - 峰值≈dsDNA 从 ZBD 通道解装载的势垒；谷值≈通道内结合阱（验证 K286/K315/K317 贡献）"
echo "  - 分析见 05_analysis.sh（DNA 质心位移 / 接触残基）。"
echo "  - 若用标准水跑、ZBD 抓 DNA 偏弱，请改用极性水(PW)重跑（见 README §7）。"
