#!/usr/bin/env bash
# 05_analysis.sh — 结果分析（贴合教程：gmx mindist / gmx wham / gmx traj）
# 分组：HEX_A / HEX_B 来自 index.ndx；S2 额外需要 DNA 组。
set -e
cd "$(dirname "$0")/.."

SYS=${1:-9IM3}
NDX="work/${SYS}/index.ndx"
WIN="work/${SYS}/windows"

echo "== A) 双六聚体解离自由能面（04 已算；此处仅复核）=="
[ -f "$WIN/profile.xvg" ] && echo "  见 $WIN/profile.xvg（峰值=解离势垒）" \
  || echo "  先跑 04_run_pull.sh"

echo "== B) HEX_A<->HEX_B 最小距离时间线（组装/破裂状态）=="
# 用一条自由平衡/生产轨迹（请先准备好 traj.xtc 与 topol.tpr，命名见下）
TRAJ=${2:-work/${SYS}/md.xtc}
TPR=${3:-work/${SYS}/md.tpr}
if [ -f "$TRAJ" ] && [ -f "$TPR" ]; then
  echo "HEX_A"$'\n'"HEX_B" | gmx mindist -f "$TRAJ" -s "$TPR" -n "$NDX" \
       -o "$WIN/mindist_A_B.xvg" -od "$WIN/mindist_A_B_dist.xvg"
  echo "  产出 mindist_A_B_dist.xvg：距离<~1.5 nm 视为界面接触（双六聚体 intact）"
else
  echo "  未找到 $TRAJ / $TPR；把自由 MD 轨迹按此命名后可重跑本步。"
fi

echo "== C) 界面接触残基寿命（可选，须先建精简接口组，见 README §9）=="
echo "  若已建 ZBD_A / ZBD_B 两组（仅 ZBD 区域珠子），可运行："
echo "    echo \"ZBD_A\" >/dev/null; gmx pairdist -f $TRAJ -s $TPR -n $NDX \\"
echo "      -ref 'group \"ZBD_A\"' -sel 'group \"ZBD_B\"' -o $WIN/contacts.xvg"
echo "  再用 awk 统计每帧 < 1.2 nm 的接触对数，定位关键界面残基。"

echo "== D) S2：dsDNA 质心位移（需 DNA 组 + S2 轨迹）=="
echo "  建 DNA 索引组后：gmx traj -f s2.xtc -s s2.tpr -n s2.ndx -com -noid \\"
echo "    -ng 1  (选 DNA 组)  -> 看 DNA 质心 RMSD / 沿轴坐标，判断 ZBD 通道结合稳定性。"

echo "== E) S1 自发组装：对接角分布（可选，用 VMD/PyMOL 或 gmx covar）=="
echo "  初级指标用 B) 的最小距离即可；对接角(~65°张开/扭转)可用 VMD 量两六聚体主轴的夹角。"
