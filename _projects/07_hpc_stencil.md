---
layout: page
title: Parallel Heat Stencil
description: A hybrid MPI and OpenMP heat stencil scaled from one CPU core to multiple Leonardo nodes
img: assets/img/hpc_mpi_strong_speedup.png
thumbnail_padded: true
importance: 2
category: HPC
code: https://github.com/Jac-Zac/HPC_Final_Project
slides: https://canva.link/eyg24os7b2z8kkh
---

A 5-point stencil solver for 2D heat diffusion, written in C and parallelized with MPI + OpenMP. Each iteration updates every cell to a weighted average of its four neighbours (center 0.5, neighbours 0.125), with fixed sources injecting energy. Arithmetic intensity is very low, so the kernel is memory-bound and almost all of the optimization work goes into memory traffic. Benchmarked on Cineca Leonardo and the Orfeo EPYC cluster, and validated against a Python reference for energy conservation.

{% include project_actions.liquid %}

<figure class="my-3">
  <video
    class="img-fluid rounded z-depth-1 d-block mx-auto"
    width="640"
    height="640"
    controls
    playsinline
    preload="none"
    poster="{{ '/assets/img/hpc_stencil_simulation_poster.webp' | relative_url }}"
    aria-labelledby="heat-stencil-caption"
  >
    <source src="{{ '/assets/img/hpc_stencil_simulation.mp4' | relative_url }}" type="video/mp4">
    <a href="{{ '/assets/img/hpc_stencil_simulation.webp' | relative_url }}">Open the heat diffusion animation</a>
  </video>
  <figcaption id="heat-stencil-caption" class="caption">Five heat sources diffuse across the grid. Heat that leaves one edge re-enters on the opposite side.</figcaption>
</figure>

| Experiment         | Result                                                     |
| ------------------ | ---------------------------------------------------------- |
| Single-core tuning | ~43% from loop hoisting, ~33% from non-temporal stores     |
| OpenMP (1 node)    | ~27× at 112 threads; `spread` ≈ 2.2× `close` at 32 threads |
| MPI strong scaling | 16.76× going from 1 to 16 nodes (3 to 48 MPI ranks)        |
| MPI weak scaling   | ~100% efficiency out to 48 ranks                           |

## Single-thread optimization

Two single-thread optimizations (10,000² grid, 100 iterations, Orfeo THIN partition):

- **Row-offset hoisting:** precompute per-row pointers outside the inner loop, so offsets are computed once per row instead of once per cell. ~43% runtime reduction over the initial version.
- **Non-temporal stores:** the output is not reused soon, so streaming it past the cache avoids cache pollution on this memory-bound kernel. ~33% reduction.

## OpenMP

The plane update and the energy reduction are parallelized across rows with `#pragma omp parallel for schedule(static)`, preserving cache locality. NUMA placement is the main factor: thread-pinning variables (`OMP_PLACES`, `OMP_PROC_BIND`) are not sufficient if the grid is first zeroed by a single thread, because every page is then allocated on one NUMA node. Initializing under the same parallel schedule (first-touch) places each thread's pages on its local node.

Thread binding then dominates, structured by the node's 8 NUMA regions. On one 112-core Leonardo node (25,000² grid, 200 iterations), `spread` scales near-linearly up to 8 threads (7.83× on 8): each thread lands in its own region and gets that region's full memory bandwidth. Past 8 threads, regions hold multiple threads and their bandwidth saturates, so efficiency falls. `close` instead packs threads into one region at a time, saturating it early so the extra cores there add little: 7.93× at 32 threads, against 17.49× for `spread` (a 2.2× difference). At full occupancy the node's aggregate bandwidth is the ceiling, so both bindings converge near 27×.

{% include figure.liquid path="assets/img/hpc_openmp_speedup.png" class="img-fluid rounded z-depth-1 my-3" alt="OpenMP speedup on Leonardo: spread binding above close until bandwidth saturates near 27x" zoomable=true %}

## MPI

The grid is decomposed into per-process blocks, each framed by a one-cell halo of ghost cells holding the neighbours' edges. Each process starts a non-blocking halo exchange, updates its interior, then waits for the data it needs to update the borders. Across the runs, the maximum communication time over ranks is much lower than the maximum computation time. It is **2.26 s at 3 ranks**, peaks at **4.68 s at 6 ranks**, and falls to **0.72 s at 48 ranks**.

{% include figure.liquid path="assets/img/hpc_mpi_time_breakdown.png" class="img-fluid rounded z-depth-1 my-3" alt="Maximum per-rank computation and communication times for each MPI run" zoomable=true caption="Computation and communication times are maximized separately over ranks. The two values can come from different ranks." %}

With a 50,000 × 50,000 grid and 1,000 iterations, **16 nodes run 16.76× faster than one node**, using three MPI ranks per node and eight threads per rank. The smaller working set per rank and higher aggregate memory bandwidth may account for the slight gain above linear scaling. Weak-scaling efficiency stays near 100% through 48 ranks.

<div class="row">
<div class="col-sm-6 mt-3 mt-md-0">
{% include figure.liquid path="assets/img/hpc_mpi_strong_speedup.png" sizes="(min-width: 1000px) 470px, (min-width: 576px) 47vw, 95vw" class="img-fluid rounded z-depth-1" alt="MPI strong-scaling speedup tracking ideal up to 48 tasks" zoomable=true %}
</div>
<div class="col-sm-6 mt-3 mt-md-0">
{% include figure.liquid path="assets/img/hpc_mpi_weak_efficiency.png" sizes="(min-width: 1000px) 470px, (min-width: 576px) 47vw, 95vw" class="img-fluid rounded z-depth-1" alt="MPI weak-scaling efficiency near 100% up to 48 tasks" zoomable=true %}
</div>
</div>

## Closing remarks

Profile-guided optimization and huge pages gave no measurable benefit in these runs.
