#!/usr/bin/env bash
# 00_fetch.sh — 下载文章沉积的 E5 结构（均已释放）
# 优先取"生物学装配"(*.pdb1)，会把对称拷贝展开成完整多聚体。
set -e
cd "$(dirname "$0")/.."
mkdir -p pdb work
base="https://files.rcsb.org/download"

declare -A ids=( [9IM3]=double_hexamer [9ILY]=apo_hexamer [9ILZ]=dna_complex \
                 [9IM0]=primase_focus [9IM1]=ssdna_atp_1 [9IM2]=ssdna_atp_2 )

for id in "${!ids[@]}"; do
  echo "== $id (${ids[$id]}) =="
  curl -fSL "$base/${id}.pdb"    -o "pdb/${id}.pdb"    && echo "  saved pdb/${id}.pdb"
  # 生物学装配：含完整对称拷贝（9IM3 的双六聚体、9ILY 的六聚体）
  if curl -fSL "$base/${id}.pdb1" -o "pdb/${id}_bio.pdb"; then
    echo "  saved pdb/${id}_bio.pdb (biological assembly)"
  else
    echo "  (no biological assembly for $id, 用 pdb/${id}.pdb)"
    cp "pdb/${id}.pdb" "pdb/${id}_bio.pdb"
  fi
done

echo
echo "主体系：work 时以 pdb/9IM3_bio.pdb 作双六聚体输入。"
echo "S1 组装起点：pdb/9ILY_bio.pdb（apo 六聚体）。"
