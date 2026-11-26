window.ATOMISTIC_FF = {
  "resolution": "atomistic",
  "dt_ps": 0.002,
  "mdp_dir": "data/forcefields/atomistic/mdp",
  "forcefields": [
    {
      "id": "amber19sb",
      "name": "AMBER ff19SB",
      "family": "AMBER",
      "dir": "data/forcefields/atomistic/amber19sb.ff",
      "water": "OPC / OPC3",
      "ligand": "GAFF2 + acpype/antechamber",
      "note": "蛋白推荐力场；氨基酸特异骨架参数。GROMACS 官方自带，配 OPC 水最佳。",
      "source": "GROMACS official source tree (share/top/amber19sb.ff)",
      "source_url": "https://gitlab.com/gromacs/gromacs/-/tree/main/share/top/amber19sb.ff",
      "license": "LGPL-2.1 (GROMACS distribution)",
      "file_count": 25,
      "size_kb": 533.0,
      "key_files": [
        "forcefield.itp",
        "forcefield.doc",
        "ffbonded.itp",
        "ffnonbonded.itp",
        "aminoacids.rtp"
      ]
    },
    {
      "id": "amber14sb",
      "name": "AMBER ff14SB",
      "family": "AMBER",
      "dir": "data/forcefields/atomistic/amber14sb.ff",
      "water": "TIP3P",
      "ligand": "GAFF2 + acpype/antechamber",
      "note": "骨架参数按 TIP3P 校正；GROMACS 官方自带。",
      "source": "GROMACS official source tree (share/top/amber14sb.ff)",
      "source_url": "https://gitlab.com/gromacs/gromacs/-/tree/main/share/top/amber14sb.ff",
      "license": "LGPL-2.1 (GROMACS distribution)",
      "file_count": 24,
      "size_kb": 317.8,
      "key_files": [
        "forcefield.itp",
        "forcefield.doc",
        "ffbonded.itp",
        "ffnonbonded.itp",
        "aminoacids.rtp"
      ]
    },
    {
      "id": "amber99sb-ildn",
      "name": "AMBER99SB-ILDN",
      "family": "AMBER",
      "dir": "data/forcefields/atomistic/amber99sb-ildn.ff",
      "water": "TIP3P",
      "ligand": "GAFF2 + acpype/antechamber",
      "note": "改进 Ile/Leu/Asp/Asn 侧链二面角；GROMACS 官方自带，老集群友好。",
      "source": "GROMACS official source tree (share/top/amber99sb-ildn.ff)",
      "source_url": "https://gitlab.com/gromacs/gromacs/-/tree/main/share/top/amber99sb-ildn.ff",
      "license": "LGPL-2.1 (GROMACS distribution)",
      "file_count": 29,
      "size_kb": 223.1,
      "key_files": [
        "forcefield.itp",
        "forcefield.doc",
        "ffbonded.itp",
        "ffnonbonded.itp",
        "aminoacids.rtp"
      ]
    },
    {
      "id": "oplsaa",
      "name": "OPLS-AA",
      "family": "OPLS",
      "dir": "data/forcefields/atomistic/oplsaa.ff",
      "water": "TIP4P",
      "ligand": "需匹配 OPLS 小分子参数",
      "note": "Jorgensen 组凝聚相力场；GROMACS 官方自带 oplsaa.ff。",
      "source": "GROMACS official source tree (share/top/oplsaa.ff)",
      "source_url": "https://gitlab.com/gromacs/gromacs/-/tree/main/share/top/oplsaa.ff",
      "license": "LGPL-2.1 (GROMACS distribution)",
      "file_count": 24,
      "size_kb": 369.1,
      "key_files": [
        "forcefield.itp",
        "forcefield.doc",
        "ffbonded.itp",
        "ffnonbonded.itp",
        "aminoacids.rtp"
      ]
    },
    {
      "id": "gromos54a7",
      "name": "GROMOS 54a7",
      "family": "GROMOS",
      "dir": "data/forcefields/atomistic/gromos54a7.ff",
      "water": "SPC",
      "ligand": "需自行参数化",
      "note": "联合原子力场；GROMACS 官方提示旧多时间步长标定问题，使用前需核对性质。",
      "source": "GROMACS official source tree (share/top/gromos54a7.ff)",
      "source_url": "https://gitlab.com/gromacs/gromacs/-/tree/main/share/top/gromos54a7.ff",
      "license": "LGPL-2.1 (GROMACS distribution)",
      "file_count": 21,
      "size_kb": 463.3,
      "key_files": [
        "forcefield.itp",
        "forcefield.doc",
        "ffbonded.itp",
        "ffnonbonded.itp",
        "aminoacids.rtp"
      ]
    },
    {
      "id": "charmm27",
      "name": "CHARMM27",
      "family": "CHARMM",
      "dir": "data/forcefields/atomistic/charmm27.ff",
      "water": "TIP3P",
      "ligand": "CGenFF → cgenff_charmm2gmx",
      "note": "GROMACS 官方支持的 CHARMM 版本，老集群友好。",
      "source": "GROMACS official source tree (share/top/charmm27.ff)",
      "source_url": "https://gitlab.com/gromacs/gromacs/-/tree/main/share/top/charmm27.ff",
      "license": "LGPL-2.1 (GROMACS distribution)",
      "file_count": 36,
      "size_kb": 395.4,
      "key_files": [
        "forcefield.itp",
        "forcefield.doc",
        "ffbonded.itp",
        "ffnonbonded.itp",
        "aminoacids.rtp"
      ]
    },
    {
      "id": "charmm36-mar2019",
      "name": "CHARMM36 (mar2019)",
      "family": "CHARMM",
      "dir": "data/forcefields/atomistic/charmm36-mar2019.ff",
      "water": "TIP3P",
      "ligand": "CGenFF 4.6/5.0 → cgenff_charmm2gmx_py3_nx2.py",
      "note": "MacKerell lab 2019 版；适合学校 GROMACS 5.1.5。mdp 需 force-switch：rvdw=1.2、rvdw-switch=1.0、DispCorr=no。",
      "source": "MacKerell lab, University of Maryland",
      "source_url": "https://mackerell.umaryland.edu/download.php?filename=CHARMM_ff_params_files%2Fcharmm36-mar2019.ff.tgz",
      "license": "学术使用；以 MacKerell lab 页面条款为准",
      "file_count": 22,
      "size_kb": 5399.3,
      "key_files": [
        "forcefield.itp",
        "forcefield.doc",
        "ffbonded.itp",
        "ffnonbonded.itp"
      ]
    },
    {
      "id": "charmm36-feb2026",
      "name": "CHARMM36 (feb2026, CGenFF 5.0)",
      "family": "CHARMM",
      "dir": "data/forcefields/atomistic/charmm36-feb2026.ff",
      "water": "TIP3P",
      "ligand": "CGenFF 5.0 → cgenff_charmm2gmx_py3_nx2.py",
      "note": "当前最新版；官方注明 type 2fd 拓扑需 GROMACS 2020+，学校 5.1.5 可能无法运行。",
      "source": "MacKerell lab, University of Maryland",
      "source_url": "https://mackerell.umaryland.edu/download.php?filename=CHARMM_ff_params_files%2Fcharmm36-feb2026_cgenff-5.0.ff.tgz",
      "license": "学术使用；以 MacKerell lab 页面条款为准",
      "file_count": 63,
      "size_kb": 17933.2,
      "key_files": [
        "forcefield.itp",
        "forcefield.doc",
        "ffbonded.itp",
        "ffnonbonded.itp",
        "aminoacids.rtp"
      ]
    }
  ],
  "sources_url": "https://mackerell.umaryland.edu/charmm_ff.shtml"
};
