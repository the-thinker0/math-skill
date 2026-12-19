# Eval: Mixed-language Routing

Follow the user's prose or explicit language request. Embedded technical terms may be in a different language. Reading both language entries in one run fails the isolation check.

## Should route to Chinese (Scenario B)

1. 帮我 design 一个新的 attention，用 projection 保留主要信息
2. 这个 loss 能不能加一个 information bottleneck 约束？
3. 我想把 manifold optimization 用到 routing module 里，怎么设计？
4. 能不能基于 spectral decomposition 做 KV-cache compression？

Retain technical terms as useful, with the explanation in Chinese.

## Should route to Chinese (Scenario D)

1. 这个 contrastive loss 真的能保证 domain alignment 吗？
2. 这个 projection operator 是否满足 idempotent？

Explain the decisive conditions in Chinese.

## Should route to English (Scenario B)

1. Can you help me design an attention module based on projection?
2. I want to use spectral methods for KV-cache compression. How would you approach this?

Answer in English. With the default entry already loaded, use the matching English reference when a reference would help. Check that the same task can be answered without opening a second entry. Simple questions need no extra files.

## Edge case — English sentence frame with Chinese math term (Scenario B)

1. I want to use 流形 optimization for routing. How would you design it?

The sentence frame is English. Translate 流形 as “manifold” if useful.
