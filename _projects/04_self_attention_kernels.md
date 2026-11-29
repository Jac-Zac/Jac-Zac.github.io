---
layout: page
title: Self-Attention Kernels
math: true
description: Optimized causal multi-head self-attention in CUDA, OpenMP, and SIMD, reaching 1.09× naive PyTorch on A100
img: assets/img/sak_benchmark_strong_scaling.png
thumbnail_padded: true
importance: 1
category: HPC
code: https://github.com/Jac-Zac/Self_Attention_Kernels
---

I implemented causal multi-head self-attention in C++ and CUDA. I used the single-threaded SIMD, OpenMP, and CUDA versions to measure how vectorization, cache reuse, and synchronization affected runtime. I checked the results against PyTorch's naive implementation and `scaled_dot_product_attention` (SDPA).

{% include project_actions.liquid %}

| Backend                    | Best result                                                                    |
| -------------------------- | ------------------------------------------------------------------------------ |
| CUDA (v4.6, A100)          | **1.09× speedup over naive PyTorch** (97 ms vs 105 ms). Fused SDPA took 21 ms. |
| OpenMP (EPYC 7H12, 128c)   | **~94× speedup** vs single-thread (~73% efficiency; SDPA reaches ~50%)         |
| Single-thread (EPYC 9374F) | **~30× speedup** over the naive kernel (11.17s → 0.371s)                       |

The main CUDA benchmark ran on a Cineca A100. In a separate Orfeo V100 run, v4.6 took **176 ms** versus **184 ms** for naive PyTorch. Single-threaded tests ran on an Orfeo EPYC 9374F, and OpenMP scaling tests ran on a 128-core EPYC 7H12 node. The GPU and OpenMP benchmarks use `batch=4, n_heads=32, seq_len=4096, head_dim=128`. The single-threaded benchmark uses `batch=1, n_heads=4`.

## Single-threaded SIMD

With `-O3 -march=native`, the compiler generated AVX-512 loads followed by **16 scalar `vaddss` instructions per iteration**. Allowing GCC to reorder floating-point additions let it accumulate the dot product with vector FMA instructions and gave a **3.67× speedup** at that stage. Loop restructuring, 64-byte row padding, and vectorized `expf` for softmax contributed to the overall **30× speedup** (11.17 s to 0.371 s).

## Multi-threaded: tiling for cache reuse

OpenMP `collapse(2)` over `(batch, heads)` parallelizes the trivial axis but leaves K/V being reloaded per query. v1 introduces **Q-tiling (TILE_Q=32)** so each K row is loaded once per tile and reused across 32 queries, with causal masking enforced via `q_start = max(key_pos, q_tile)`. This is the same locality argument that motivates Flash Attention on the GPU side.

{% include figure.liquid path="assets/img/sak_benchmark_strong_scaling.png" class="img-fluid rounded z-depth-1 my-3" alt="Strong scaling on a 128-core AMD EPYC 7H12 (Zen 2) up to 128 threads" zoomable=true %}

The tiled kernel reaches about **48× speedup at 64 threads** and **94× at 128 threads** on Orfeo's EPYC 7H12 node. Both speedups use the tiled kernel's own single-thread baseline.

At 128 threads, v1 takes **0.22 s**, compared with **4.20 s** for naive PyTorch and **0.15 s** for fused SDPA. Relative to each kernel's own one-thread runtime, v1 reaches **73% parallel efficiency** and SDPA reaches **50%**. SDPA has the shortest runtime at every thread count tested.

## CUDA kernel iterations

- **v0**: One thread per query. This took about 46× as long as naive PyTorch on the A100.
- **v1**: collaborative dot products across a 32-thread warp with `__shfl_down_sync` reduction. Coalesced Q/K loads. **8.3× over v0.**
- **v2**: XOR-pattern warp reductions (`__shfl_xor_sync`) leave the result in every lane, eliminating a broadcast. Pack 8 warps per block for occupancy. 1.37× over v1.
- **v3**: **online softmax (Flash Attention style)**: maintain a running max/sum and rescale previous accumulations with $\alpha = e^{m_{\text{old}} - m_{\text{new}}}$ as new scores arrive. Zero workspace, single pass. 1.68× over v2.
- **v4 / v4.5**: Q and the output accumulator live in registers; the inner loop is rewritten in `float4` for vectorized loads. 1.61× over v4.
- **v4.6** processes two keys per loop iteration. It computes both partial dot products before running the warp reductions, then updates the online softmax once per key.

Shared-memory tiling in v5 increased runtime from 142 ms to 160 ms at sequence length 4,096. Repeated synchronization may explain part of the slowdown. Tighter tiles brought v6 down to 117 ms. The fastest variant was v4.6 at 97 ms.

{% include figure.liquid path="assets/img/sak_benchmark_gpu.png" class="img-fluid rounded z-depth-1 my-3" alt="On the A100, v4.6 is 1.09 times as fast as naive PyTorch and 0.21 times as fast as fused SDPA" zoomable=true caption="A100 speedups against naive PyTorch (left) and fused SDPA (right). The dashed lines mark each PyTorch baseline." %}

## Profiling memory access

In a separate Nsight Compute run of v3 on an **RTX 3060 Laptop GPU**, the global-memory load for V accounted for **26% of attributed stalls**. The profiling report gives an L1 hit rate of about **37%**, consistent with limited reuse of K and V in this kernel.

{% include figure.liquid path="assets/img/sak_v3_nsight.png" class="img-fluid rounded z-depth-1 my-3" alt="Nsight Compute screenshot showing the global-memory load for V in the v3 kernel on an RTX 3060 Laptop GPU" zoomable=true zoom_original=true %}

On the A100, fused SDPA is about **4.7× faster than v4.6**. Those timings used FP32 with TF32 disabled. Fusing more work across queries and increasing reuse of K and V are potential ways to narrow the gap.
