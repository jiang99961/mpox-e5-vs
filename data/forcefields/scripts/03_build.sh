#!/usr/bin/env bash
# 03_build.sh — 组装体系（贴合 Martini 官方 "Proteins in Solution" 教程）
#  1) 加盒子并居中
#  2) 溶剂化：gmx solvate -cs water.gro   （water.gro 取自 Martini 3 教程，放项目根目录）
#  3) 加离子：gmx genion（0.15 M NaCl，可选补 Mg2+）
#  4) 建索引分组（分组 = GROMACS pull 用的 HEX_A / HEX_B；以及 SYSTEM）
#
# 关键：下面的 gmx 命令与教程逐字对应，仅把体系名/拓扑名换成我们自己的。
set -e
cd "$(dirname "$0")/.."

SYS=${1:-9IM3}                 # 默认双六聚体 9IM3
CG="work/cg_${SYS}.pdb"
TOP="work/topol_${SYS}.top"
FFDIR="martini2.ff"
WATER="water.gro"              # Martini 3 教程提供的 10 nm 水盒；极性水用 water_polarizable.gro
WBOX=22; LBOX=32               # 矩形盒 X=Y=22, Z=32 nm（给拉拽留余量；按最大窗口调大）

[ -f "$WATER" ] || { echo "[error] 缺少 $WATER，请从 Martini 3 教程(Proteins in Solution)下载放到项目根目录"; exit 1; }
[ -f "$CG" ]    || { echo "[error] 先跑 01_martinize.sh 生成 $CG"; exit 1; }

mkdir -p "work/${SYS}"
echo "== 1) 加盒子 + 居中 =="
gmx editconf -f "$CG" -o "work/${SYS}/box.gro" -c -box $WBOX $WBOX $LBOX

echo "== 2) 溶剂化（教程：gmx solvate -cs water.gro）=="
gmx solvate -cp "work/${SYS}/box.gro" -cs "$WATER" \
            -o "work/${SYS}/solv.gro" -p "$TOP" -nice 0

echo "== 3) 加离子（教程：先 grompp 出 ions.tpr，再 gmx genion）=="
gmx grompp -f mdp/emin.mdp -c "work/${SYS}/solv.gro" -p "$TOP" \
           -o "work/${SYS}/ions.tpr" -maxwarn 1
gmx genion -s "work/${SYS}/ions.tpr" -p "$TOP" \
           -o "work/${SYS}/solv_ions.gro" \
           -pname NA -nname CL -neut -conc 0.15
# 可选：补少量 Mg2+（酶活必需）。注意 -conc 会让 genion 自行平衡电荷：
#   gmx genion -s work/${SYS}/ions.tpr -p $TOP -o work/${SYS}/solv_ions.gro -gname MG -conc 0.01

echo "== 4) 建索引分组（分组 = pull 用的 HEX_A / HEX_B）=="
# 9IM3_bio 是 12 条链（两个六聚体）。按 PDB 链 ID 出现次序，前 6 条 -> HEX_A，后 6 条 -> HEX_B。
# （若实际链排列不是 6+6，请用 VMD/gmx make_ndx 手动调整这两组，名称须与 pull.mdp 一致。）
awk '
  /^ATOM/ || /^HETATM/ {
    chain=$5; idx=$2+0
    if (!(chain in rank)) { rank[chain]=++nr }
    r=rank[chain]
    if (r<=6) { a[++na]=idx } else { b[++nb]=idx }
  }
  END {
    printf "[ HEX_A ]\n"; for(i=1;i<=na;i++) printf "%d ", a[i]; print ""
    printf "[ HEX_B ]\n"; for(i=1;i<=nb;i++) printf "%d ", b[i]; print ""
    printf "[ SYSTEM ]\n"; for(i=1;i<=na;i++) printf "%d ", a[i]; for(i=1;i<=nb;i++) printf "%d ", b[i]; print ""
  }
' "$CG" > "work/${SYS}/index.ndx"

echo "产出："
echo "  work/${SYS}/solv_ions.gro   (已溶剂化+离子)"
echo "  $TOP                        (已追加 water/ions)"
echo "  work/${SYS}/index.ndx        (含 HEX_A / HEX_B / SYSTEM 分组)"
echo "下一步：04_run_pull.sh 做 S3 伞形采样（gmx pull）。"
