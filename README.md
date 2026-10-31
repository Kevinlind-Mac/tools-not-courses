# tools-not-courses

SkinScan App + 可复用的 Grok Bot Skills 的 monorepo。

## 目录结构
```
apps/
  skinscan/        # SkinScan App（Expo / React Native）
skills/
  gongwen/                 # 体制内公文起草
  offer/                   # 合同Offer速审
  ai/                      # 发布前合规去AI味
  skill-1793417954937/     # 错题本学习计划
  skill-1793418087853/     # 评论区转选题池
```

每个 skill 目录包含 `SKILL.md`（YAML frontmatter：name + description）。

## 已弃用
旧的独立仓库 `skinscan` 与 `gongwen-skill` 已弃用（deprecated），后续请以本仓库为准。
