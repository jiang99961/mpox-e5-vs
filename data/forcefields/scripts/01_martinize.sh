#!/usr/bin/env bash
# 01_martinize.sh — 蛋白粗粒化（Martini 3, martinize2）
# 对每个需要的 PDB 跑一遍，产出 cg_*.pdb + topol_*.top
set -e
cd "$(dirname "$0")/.."

MARTINIZE2=martinize2
FF=martini22
DSSP=/usr/bin/mkdssp          # dssp 路径；没有就走下面 -no-ss 分支

mkdir -p work

for p in pdb/9IM3_bio.pdb pdb/9ILY_bio.pdb; do
  name=$(basename "$p" .pdb)
  echo "== martinize $name =="
  if command -v "$DSSP" >/dev/null 2>&1; then
    $MARTINIZE2 -f "$p" -o "work/topol_${name}.top" -x "work/cg_${name}.pdb" \
                -ff $FF -dssp "$DSSP" \
                -elastic -ef 0.5 -el 0.5 -eu 0.9 -ea BB -ep 0.5
  else
    echo "  [warn] dssp 未找到，改用 -no-ss -p backbones（全 coil + 弹性网络保形）"
    $MARTINIZE2 -f "$p" -o "work/topol_${name}.top" -x "work/cg_${name}.pdb" \
                -ff $FF -no-ss -p backbones \
                -elastic -ef 0.5 -el 0.5 -eu 0.9 -ea BB -ep 0.5
  fi

  # 生成位置限制文件（教程风格：gmx genrestr），供 eq.mdp 的 -DPOSRES 使用
  echo "== genrestr $name (POSRES) =="
  gmx genrestr -f "work/cg_${name}.pdb" -o "work/posre_${name}.itp" -fc 1000 1000 1000
  # 在 [ system ] 之前插入 #ifdef POSRES 包含
  awk -v itp="posre_${name}.itp" '
    /^\[ *system *\]/ {
      print "#ifdef POSRES"
      print "#include \"" itp "\""
      print "#endif"
    }
    { print }
  ' "work/topol_${name}.top" > "work/topol_${name}.top.tmp" \
    && mv "work/topol_${name}.top.tmp" "work/topol_${name}.top"
done

echo "产出：work/cg_9IM3.pdb + work/topol_9IM3.top 等"
echo "注意：martinize2 默认每条链一个 moleculetype（12 链→12 段），"
echo "      六聚体内部靠弹性网络保形，两个六聚体之间不连键，可分离。"
