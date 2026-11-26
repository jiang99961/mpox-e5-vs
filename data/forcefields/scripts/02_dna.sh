#!/usr/bin/env bash
# 02_dna.sh — 生成 60 bp B 型 dsDNA 的 Martini 3 拓扑（仅 S2 用）
# 依赖：dna-itp（pip install dna-itp）或 github.com/Tsjerk/DNAmartini 的 dna_itp.py
set -e
cd "$(dirname "$0")/.."

DNA_ITP=dna_itp.py          # 或 DNAmartini 仓库里的 dna_itp.py
WORK=work/dna
mkdir -p "$WORK"

# 文章用的随机序列 dsDNA；这里给一段示意 60-mer（ATGC 任意，可替换）
SEQ_T="ATCGATCGGCTAGCTAGCATCGATCGGCTAGCTAGCATCGATCGGCTAGCTAGCATCGATCGGCTA"
# dna_itp.py 一般只需一条链，自动补互补链；具体参数看该工具 --help

echo "== build dsDNA (Martini 3) =="
python "$DNA_ITP" -b "$SEQ_T" -f "$WORK/dsdna.pdb" -o "$WORK/dsdna" \
  || python "$DNA_ITP" --seq "$SEQ_T" --pdb "$WORK/dsdna.pdb" --itp "$WORK/dsdna.itp"

echo "产出：$WORK/dsdna.pdb + $WORK/dsdna.itp（[ moleculetype ] DNA）"
echo "下一步：把它塞进 9IM3 的 ZBD 通道（见 README §6 拓扑合并 + §5 溶剂化）"
