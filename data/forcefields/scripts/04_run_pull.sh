#!/usr/bin/env bash
# 04_run_pull.sh — S3 伞形采样（贴合 GROMACS 官方 "Umbrella Sampling" 教程）
# 流程：min -> eq(POSRES) -> SMD(恒速拉开,生成路径) -> 按目标距离取帧 -> 每窗口 umbrella 受限 MD -> gmx wham
# 分组：pull 用 index.ndx 里的 HEX_A(参考组) / HEX_B(拉拽组)；关键词与教程一致。
set -e
cd "$(dirname "$0")/.."

SYS=${1:-9IM3}
TOP="work/topol_${SYS}.top"
CONF="work/${SYS}/solv_ions.gro"
NDX="work/${SYS}/index.ndx"
WIN="work/${SYS}/windows"
mkdir -p "$WIN"

[ -f "$CONF" ] || { echo "[error] 先跑 03_build.sh"; exit 1; }
[ -f "$NDX" ]  || { echo "[error] 先跑 03_build.sh 生成 index.ndx(含 HEX_A/HEX_B)"; exit 1; }

# ---------- 1) 能量最小化（教程标准第一步）----------
echo "== 1) minimization =="
gmx grompp -f mdp/emin.mdp -c "$CONF" -p "$TOP" -o "$WIN/em.tpr" -maxwarn 1
gmx mdrun -v -deffnm "$WIN/em" -ntmpi 1 -nt 8

# ---------- 2) 平衡（开 -DPOSRES，教程：grompp -r em.gro）----------
echo "== 2) equilibration (position-restrained) =="
gmx grompp -f mdp/eq.mdp -c "$WIN/em.gro" -r "$WIN/em.gro" -p "$TOP" -n "$NDX" \
           -o "$WIN/eq.tpr" -maxwarn 2
gmx mdrun -v -deffnm "$WIN/eq" -ntmpi 1 -nt 8

# ---------- 3) 恒速拉拽 SMD，生成解离路径（教程：pull-coord1-rate>0）----------
echo "== 3) steered MD (constant-velocity pull) =="
gmx grompp -f mdp/smd.mdp -c "$WIN/eq.gro" -p "$TOP" -n "$NDX" \
           -o "$WIN/smd.tpr" -maxwarn 2
gmx mdrun -v -deffnm "$WIN/smd" -pf "$WIN/smd_pullf.xvg" -px "$WIN/smd_pullx.xvg" \
          -ntmpi 1 -nt 8

# ---------- 4) 从 SMD 轨迹按目标距离取窗口初构（教程：trjconv 取帧）----------
# 读取 SMD 的初始距离，向上铺 NWIN 个窗口（解离方向只需比初始更远）
D0=$(awk '!/^[#@]/{print $2; exit}' "$WIN/smd_pullx.xvg")
D_MAX=$(awk '!/^[#@]/{d=$2} END{print d}' "$WIN/smd_pullx.xvg")
NWIN=20
echo "== 4) 提取 $NWIN 个窗口初构（SMD 距离范围 ${D0} -> ${D_MAX} nm）=="
i=0
while awk -v d0="$D0" -v dmax="$D_MAX" -v n="$NWIN" -v i="$i" 'BEGIN{exit !(i<n)}'; do
  D=$(awk -v d0="$D0" -v dmax="$D_MAX" -v n="$NWIN" -v i="$i" \
        'BEGIN{printf "%.3f", d0 + (dmax-d0)*i/(n-1)}')
  # 在 SMD 轨迹里找距离最接近 D 的时刻 t
  T=$(awk -v D="$D" '
    !/^[#@]/{
      diff=$2-D; if(diff<0) diff=-diff;
      if(NR==1 || diff<best){best=diff; t=$1}
    }
    END{print t}' "$WIN/smd_pullx.xvg")
  gmx trjconv -f "$WIN/smd.xtc" -s "$WIN/smd.tpr" -n "$NDX" \
              -o "$WIN/win_${i}.gro" -b "$T" -e "$T" -quiet
  # 把该窗口的真实距离写进 pull.mdp 的 pull-coord1-init
  sed "s/^pull-coord1-init .*/pull-coord1-init = ${D}/" mdp/pull.mdp > "$WIN/pull_${i}.mdp"
  echo "  window $i : target D=${D} nm (frame t=${T} ps)"
  i=$((i+1))
done

# ---------- 5) 每窗口 umbrella 受限 MD（教程：pull-coord1-init=真实距离, rate=0）----------
echo "== 5) 各窗口 umbrella 受限 MD =="
for ((i=0;i<NWIN;i++)); do
  [ -f "$WIN/win_${i}.gro" ] || continue
  gmx grompp -f "$WIN/pull_${i}.mdp" -c "$WIN/win_${i}.gro" -p "$TOP" -n "$NDX" \
             -o "$WIN/umbrella_${i}.tpr" -maxwarn 2
  gmx mdrun -v -deffnm "$WIN/umbrella_${i}" \
            -pf "$WIN/umb_pullf_${i}.xvg" -px "$WIN/umb_pullx_${i}.xvg" \
            -ntmpi 1 -nt 8
done

# ---------- 6) WHAM 合并 → 解离自由能面（教程：gmx wham -f *.tpr）----------
echo "== 6) gmx wham -> 解离自由能面 =="
gmx wham -f "$WIN"/umbrella_*.tpr -o "$WIN/profile.xvg" -hist "$WIN/hist.xvg" -unit kJ

echo "完成。自由能面：$WIN/profile.xvg（峰值≈解离势垒）。"
echo "WT vs DDD/A：把 D70/D72/D170 改丙氨酸并重跑 04_run_pull.sh，对比 profile.xvg。"
