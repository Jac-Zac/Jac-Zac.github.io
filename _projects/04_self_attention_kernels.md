---
layout: page
title: Self-Attention Kernels
description: My fastest CUDA kernel took 97 ms on an A100. PyTorch took 105 ms with basic operations and 21 ms with optimized attention.
search_terms: CUDA C++ A100 attention OpenMP SDPA GPU
img: assets/img/sak_benchmark_strong_scaling.png
thumbnail_padded: true
importance: 1
category: HPC
code: https://github.com/Jac-Zac/Self_Attention_Kernels
---

My fastest CUDA kernel took **97 ms** on an A100. The same workload took **105 ms** in naive PyTorch and **21 ms** with PyTorch's optimized `scaled_dot_product_attention` (SDPA).

I wrote these kernels to see how vectorization, cache reuse and synchronization affect runtime. I built the naive baseline from basic PyTorch operations and checked the kernel outputs against SDPA using query, key and value tensors from GPT-2.

| Benchmark                  | Result                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------- |
| CUDA (A100)                | **4.88 s to 97 ms** from the first kernel to v4.6                                   |
| OpenMP (EPYC 7H12)         | **94× speedup** from 1 to 128 threads for the same tiled kernel (20.61 s to 0.22 s) |
| Single thread (EPYC 9374F) | **30× speedup** over my first single-threaded kernel (11.17 s to 0.371 s)           |

The benchmarks used random inputs with sequence length 4,096 and head dimension 128. The GPU and OpenMP runs used a batch size of 4 and 32 heads. The single-threaded run used a batch size of 1 and 4 heads. The main CUDA benchmark ran on a Cineca A100 in FP32 with TF32 disabled. In a separate run on an Orfeo V100, v4.6 took **176 ms** versus **184 ms** for naive PyTorch.

## Single-threaded SIMD

I based my first CPU kernel on [Open-VIT-bench](https://github.com/HicrestLaboratory/Open-VIT-bench/blob/976c148a3fdda227918df4a8419e8cb25ef7ff89/omp_src/attention.cpp#L170). I skipped masked positions and reordered the loops before looking at the assembly. The first SIMD build used 16 scalar adds after each AVX-512 multiply. Allowing GCC to reorder the additions kept partial sums in vector registers, cutting runtime from 2.22 s to 0.604 s.

Row alignment and vectorized `expf` for softmax brought the runtime down to 0.371 s. Naive PyTorch took 1.048 s and SDPA took 0.180 s.

## OpenMP cache tiling

I first parallelized over batch items and attention heads. The tiled version (v1) processes 32 queries together so they can reuse key and value rows in cache. For each key, the loop starts at the first query in the tile that can attend to it.

{% include figure.liquid path="assets/img/sak_benchmark_strong_scaling.png" class="img-fluid rounded z-depth-1 my-3" alt="The tiled OpenMP kernel scales by about 94 times on 128 threads. PyTorch SDPA takes less time at every tested thread count." zoomable=true zoom_original=true caption="OpenMP results on the Orfeo EPYC 7H12 node. The left panel uses each implementation's own one-thread time as its baseline. The right panel shows absolute runtime." %}

The tiled kernel reached **48×** at 64 threads and **94×** at 128 threads, both measured from its own one-thread time. At 128 threads, it took **0.22 s**, versus **4.20 s** for naive PyTorch and **0.15 s** for SDPA. SDPA had the shortest runtime at every thread count tested.

## CUDA kernel iterations

- **v0–v2.** The first kernel used one thread per query and took 4.88 s. Moving each query to a 32-thread warp cut that to 0.59 s. Changing the warp reduction and packing eight warps into a block brought it to 0.43 s.
- **v3–v4.5.** Online softmax kept a running maximum and sum, which removed the need for a score buffer. Keeping the query and output in registers and using `float4` loads brought runtime to 142 ms.
- **v4.6.** The kernel computes two partial dot products before their warp reductions, then updates softmax once per key. This version took 97 ms.

In v5, loading eight-key tiles into shared memory added a barrier before and after each tile's computation. It took 160 ms, up from 142 ms in v4.5. The v6 kernel kept the same tile size, used vectorized loads, and reversed the query-block order. It took 117 ms. PyTorch SDPA ran about **4.7×** as fast as my best kernel on this workload.

{% include figure.liquid path="assets/img/sak_benchmark_gpu.png" class="img-fluid rounded z-depth-1 my-3" alt="On the A100, v4.6 is the fastest tested CUDA variant, at 1.09 times the speed of naive PyTorch and 0.21 times the speed of PyTorch SDPA." zoomable=true zoom_original=true caption="A100 speedups against naive PyTorch (left) and PyTorch SDPA (right). The dashed lines mark each PyTorch baseline." %}

## Profiling memory access

I profiled v3 separately on an RTX 3060 Laptop GPU. Nsight Compute attributed **26% of stalls** to one global-memory load in the inner loop, where each query reads the value rows it can attend to.

{% include figure.liquid path="assets/img/sak_v3_nsight.png" class="img-fluid rounded z-depth-1 my-3" alt="Nsight Compute source view for the v3 kernel. The global-memory load at PTX line 240 has 26 percent in the attributed-stalls column." zoomable=true zoom_original=true %}
