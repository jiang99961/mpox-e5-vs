window.OTHER_FF = {
  "generated": "2026-11-26T17:09:35",
  "local_files": [
    {
      "category": "Martini Go 模型",
      "path": "C:/Users/姜/Desktop/martini'/go_atomtypes.itp",
      "name": "go_atomtypes.itp",
      "size_kb": 14.4,
      "lines": 324,
      "note": "Go 模型原子类型；非独立力场，需配合 MARTINI 主 itp 使用"
    },
    {
      "category": "Martini Go 模型",
      "path": "C:/Users/姜/Desktop/martini'/go_nbparams.itp",
      "name": "go_nbparams.itp",
      "size_kb": 56.4,
      "lines": 703,
      "note": "Go 模型非键参数（[ nonbond_params ] 中可见 ;go bond 注释）"
    },
    {
      "category": "体系拓扑",
      "path": "C:/Users/姜/Desktop/work Buddy/compere/cg-complex.top",
      "name": "cg-complex.top",
      "size_kb": 0.8,
      "lines": 43,
      "note": "E5 复合物实际拓扑，include DNA/ions 与 13 个 Protein_*.itp"
    },
    {
      "category": "体系拓扑",
      "path": "C:/Users/姜/Desktop/work Buddy/compere/Nucleic_A+Nucleic_B.itp",
      "name": "Nucleic_A+Nucleic_B.itp",
      "size_kb": 421.6,
      "lines": 8886,
      "note": "martinize2 生成的核酸链拓扑"
    }
  ],
  "local_groups": [
    {
      "category": "体系拓扑（martinize2 生成）",
      "pattern": "C:/Users/姜/Desktop/work Buddy/compere/Protein_*.itp",
      "count": 12,
      "names": [
        "Protein_A.itp",
        "Protein_B.itp",
        "Protein_C.itp",
        "Protein_E.itp",
        "Protein_F.itp",
        "Protein_J.itp",
        "Protein_M.itp",
        "Protein_N.itp",
        "Protein_O.itp",
        "Protein_Q.itp",
        "Protein_R.itp",
        "Protein_S.itp"
      ],
      "note": "按 Protein_A..S 命名，是具体体系的链拓扑，不是通用力场参数；来源为 martinize2 -ff martini22 输出。"
    },
    {
      "category": "旧 MARTINI 3 尝试",
      "pattern": "E5_Martini_Workflow/**/_sscheck_OLD_M3/*.top",
      "count": 2,
      "names": [
        "9ILY_dimer.top",
        "fix_test.top"
      ],
      "note": "目录名标注 OLD_M3，为早期 MARTINI 3 尝试留下的拓扑；项目主线已回到 MARTINI 2。"
    }
  ],
  "public": [
    {
      "id": "ff19SB",
      "name": "ff19SB",
      "family": "AMBER",
      "resolution": "全原子",
      "scope": "蛋白质（当前推荐）",
      "point": "氨基酸特异骨架参数（CMAP），配 OPC 水最佳；官方注明比 ff14SB/TIP3P 多约 33% 计算时间。",
      "gmx": "GROMACS 原生支持（amber19sb.ff）",
      "status": "reference_only",
      "sources": [
        "https://ambermd.org/AmberModels_proteins.php"
      ],
      "ref": "Tian et al., JCTC 2020, 16, 528–552 (DOI 10.1021/acs.jctc.9b00591)"
    },
    {
      "id": "ff14SB",
      "name": "ff14SB",
      "family": "AMBER",
      "resolution": "全原子",
      "scope": "蛋白质",
      "point": "骨架参数基于 Ala/Gly，含针对 TIP3P 的经验校正；官方推荐配 TIP3P 水。",
      "gmx": "GROMACS 原生支持（amber14sb.ff）",
      "status": "reference_only",
      "sources": [
        "https://ambermd.org/AmberModels_proteins.php"
      ],
      "ref": "Maier et al., JCTC 2015 (DOI 10.1021/acs.jctc.5b00255)"
    },
    {
      "id": "ff99SB-ILDN",
      "name": "AMBER99SB-ILDN",
      "family": "AMBER",
      "resolution": "全原子",
      "scope": "蛋白质",
      "point": "在 ff99SB 基础上改进 Ile/Leu/Asp/Asn 侧链二面角。曾在旧版任务中心被误列为可选力场，现仅作资料收录。",
      "gmx": "GROMACS 原生支持（amber99sb-ildn.ff）",
      "status": "reference_only",
      "sources": [
        "https://manual.gromacs.org/current/user-guide/force-fields.html",
        "https://ambermd.org/AmberModels_proteins.php"
      ],
      "ref": "Lindorff-Larsen et al., Proteins 2010"
    },
    {
      "id": "gaff2",
      "name": "GAFF2",
      "family": "AMBER",
      "resolution": "全原子",
      "scope": "小分子/配体",
      "point": "AMBER 官方推荐的有机小分子通用力场；需 antechamber 生成参数，转 GROMACS 需 ACPYPE/amb2gmx（依赖 AmberTools）。",
      "gmx": "非 GROMACS 原生；需 AMBER 工具链转换",
      "status": "reference_only",
      "sources": [
        "https://ambermd.org/AmberModels.php",
        "https://manual.gromacs.org/current/user-guide/force-fields.html"
      ],
      "ref": "AMBER 官方推荐组合：organic molecules = gaff2"
    },
    {
      "id": "amber-na",
      "name": "OL24 / OL3 / GLYCAM_06j / lipids21",
      "family": "AMBER",
      "resolution": "全原子",
      "scope": "DNA / RNA / 碳水 / 脂质",
      "point": "AMBER 官方按分子类型给出的推荐组合：DNA 用 OL24，RNA 用 OL3，碳水用 GLYCAM_06j，脂质用 lipids21。",
      "gmx": "需核对具体 GROMACS 端口；官方提示勿随意 mix and match",
      "status": "reference_only",
      "sources": [
        "https://ambermd.org/AmberModels.php"
      ],
      "ref": "ambermd.org/AmberModels.php"
    },
    {
      "id": "charmm36m",
      "name": "CHARMM36m",
      "family": "CHARMM",
      "resolution": "全原子",
      "scope": "蛋白（含固有无序蛋白 IDP）",
      "point": "CHARMM36 的蛋白改进版，针对 IDP 与折叠蛋白构象平衡优化。",
      "gmx": "需从 MacKerell lab 下载 GROMACS 格式文件（charmm36-*ff）",
      "status": "reference_only",
      "sources": [
        "https://manual.gromacs.org/current/user-guide/force-fields.html"
      ],
      "ref": "Huang et al., Nat Methods 2017（以 GROMACS 官方页为入口）"
    },
    {
      "id": "charmm36",
      "name": "CHARMM36",
      "family": "CHARMM",
      "resolution": "全原子",
      "scope": "蛋白 / 核酸 / 脂质 / 碳水",
      "point": "GROMACS 官方给出专门 mdp 设置：constraints=h-bonds、vdw-modifier=force-switch、coulombtype=PME、DispCorr=no。",
      "gmx": "CHARMM27 官方支持；CHARMM36 需 MacKerell lab 提供文件",
      "status": "reference_only",
      "sources": [
        "https://manual.gromacs.org/current/user-guide/force-fields.html"
      ],
      "ref": "manual.gromacs.org/current/user-guide/force-fields.html"
    },
    {
      "id": "cgenff",
      "name": "CGenFF",
      "family": "CHARMM",
      "resolution": "全原子",
      "scope": "小分子/配体",
      "point": "CHARMM 通用力场，通过 CGenFF/ParamChem 或 CHARMM-GUI 生成小分子参数，与 CHARMM36 配套。",
      "gmx": "随 CHARMM36 参数文件使用",
      "status": "reference_only",
      "sources": [
        "https://manual.gromacs.org/current/user-guide/force-fields.html"
      ],
      "ref": "CHARMM-GUI / CGenFF"
    },
    {
      "id": "oplsaa",
      "name": "OPLS-AA / OPLS-AA/M",
      "family": "OPLS",
      "resolution": "全原子",
      "scope": "凝聚相、小分子、蛋白",
      "point": "Jorgensen 组针对液体性质优化；最新版本为 OPLS-AA/M。GROMACS 分发含 oplsaa.ff。",
      "gmx": "GROMACS 原生支持（oplsaa.ff）",
      "status": "reference_only",
      "sources": [
        "https://manual.gromacs.org/current/user-guide/force-fields.html"
      ],
      "ref": "Jorgensen et al., JACS 1996 (DOI 10.1021/ja9621760)"
    },
    {
      "id": "gromos",
      "name": "GROMOS 53a6 / 54a7",
      "family": "GROMOS",
      "resolution": "联合原子",
      "scope": "蛋白 / 核苷酸 / 糖；小体系与聚合物",
      "point": "不含脂肪族非极性氢。GROMACS 官方文档警告：这些参数用旧的多时间步长方案标定，单一切割下密度等性质可能偏离预期。",
      "gmx": "GROMACS 原生带 43a1/45a3/53a5/53a6/54a7 等",
      "status": "reference_only",
      "sources": [
        "https://manual.gromacs.org/current/user-guide/force-fields.html"
      ],
      "ref": "GROMACS 官方力场页（含警告）"
    },
    {
      "id": "sirah",
      "name": "SIRAH",
      "family": "其他粗粒化",
      "resolution": "粗粒化",
      "scope": "蛋白 / DNA / 水 / 膜",
      "point": "AMBER 官网列出的粗粒化模型（Coarse Grain Models），与 MARTINI 是不同路线。",
      "gmx": "需单独获取；非 GROMACS 原生",
      "status": "reference_only",
      "sources": [
        "https://ambermd.org/AmberModels.php"
      ],
      "ref": "ambermd.org/AmberModels_sirah.php"
    },
    {
      "id": "martini-go",
      "name": "Martini Go 模型",
      "family": "其他粗粒化",
      "resolution": "粗粒化",
      "scope": "蛋白构象变化（Go 模型增强）",
      "point": "本机有 go_atomtypes.itp / go_nbparams.itp（Desktop/martini'），非独立力场；未整理入库，任务中心不可选。",
      "gmx": "配合 MARTINI 主 itp 使用",
      "status": "reference_only",
      "sources": [],
      "ref": "本机文件扫描 + go bond 注释"
    }
  ],
  "compare": [
    [
      "MARTINI 2",
      "粗粒化",
      "0.02 ps",
      "蛋白/DNA/膜，大体系长时间",
      "需单独下载 martini 文件",
      "已入库 · 项目 S1–S4 实际使用",
      "selectable"
    ],
    [
      "MARTINI 3",
      "粗粒化",
      "0.02 ps",
      "通用粗粒化，参数更新",
      "需单独下载 + martinize2 -ff martini3001",
      "已入库 · 备用升级路径",
      "selectable"
    ],
    [
      "AMBER ff19SB/ff14SB",
      "全原子",
      "0.002 ps",
      "蛋白精细构象",
      "原生支持",
      "本机无文件 · 仅资料",
      "reference_only"
    ],
    [
      "CHARMM36m/CHARMM36",
      "全原子",
      "0.002 ps",
      "蛋白/IDP/核酸/膜",
      "CHARMM36 需 MacKerell lab 文件",
      "本机无文件 · 仅资料",
      "reference_only"
    ],
    [
      "OPLS-AA/M",
      "全原子",
      "0.002 ps",
      "小分子/凝聚相",
      "原生 oplsaa.ff",
      "本机无文件 · 仅资料",
      "reference_only"
    ],
    [
      "GROMOS 53a6/54a7",
      "联合原子",
      "0.002 ps",
      "小体系/聚合物",
      "原生支持（有官方警告）",
      "本机无文件 · 仅资料",
      "reference_only"
    ]
  ],
  "sources": [
    [
      "AMBER 官方力场总览",
      "https://ambermd.org/AmberModels.php",
      "推荐组合、GAFF2、SIRAH"
    ],
    [
      "AMBER 蛋白力场页",
      "https://ambermd.org/AmberModels_proteins.php",
      "ff19SB / ff14SB / ff14SBonlysc"
    ],
    [
      "GROMACS 2026 官方力场页",
      "https://manual.gromacs.org/current/user-guide/force-fields.html",
      "AMBER/CHARMM/OPLS/GROMOS 支持情况与警告"
    ],
    [
      "Martini 3 原始论文",
      "https://www.nature.com/articles/s41592-021-01098-3",
      "Souza et al., Nat Methods 18, 382–388 (2021)"
    ]
  ],
  "policy": "只有「已入库」的 MARTINI 2/3 可在任务中心选用；本机额外文件与公开资料均为 reference_only，不构成可运行力场。"
};
