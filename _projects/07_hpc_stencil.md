---
layout: page
title: Parallel Heat Stencil
description: Heat diffusion took 179 seconds with 24 threads on one node and 11 seconds with 384 threads across 16 nodes.
search_terms: OpenMP MPI Leonardo C heat diffusion scaling
img: assets/img/hpc_stencil_simulation_poster.webp
img_width: 640
img_height: 640
importance: 2
category: HPC
code: https://github.com/Jac-Zac/HPC_Final_Project
slides: https://canva.link/eyg24os7b2z8kkh
---

Starting from a [C template](https://github.com/Jac-Zac/HPC_Final_Project/blob/4b55ea2d56ed338356a9dc07177e990ef836c3fa/src/stencil_template_parallel.c), I parallelized the grid update with OpenMP and implemented the MPI exchange of boundary values between blocks. A fixed simulation took **178.75 s with 24 threads on one node** and **10.67 s with 384 threads across 16 nodes**.

At each step, the solver adds heat at fixed points. Each cell then takes half its current value plus one eighth of each of its four neighbours' values. My [correctness tests](https://github.com/Jac-Zac/HPC_Final_Project/blob/main/python_src/testing/test_stencil.py) compare the C and Python results cell by cell on small grids with periodic and non-periodic boundaries.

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
  <figcaption id="heat-stencil-caption" class="caption">Heat spreads from five fixed sources and wraps around the edges of the grid.</figcaption>
</figure>

| Experiment         | Result                                                |
| ------------------ | ----------------------------------------------------- |
| OpenMP             | 27.5× speedup from 1 to 112 threads on one node       |
| MPI strong scaling | 16.76× speedup from 1 to 16 nodes (3 to 48 MPI ranks) |
| MPI weak scaling   | 98.8–101.1% efficiency through 48 ranks               |

## Single-thread optimization

I moved row-address calculations outside the inner loop. On an Orfeo THIN node with a 10,000 × 10,000 grid and 100 iterations, the newer version ran in **20.09 s**, down from **35.49 s**. The two versions also logged different final energy totals, so the timing compares the versions as a whole.

The slides report a separate ~33% improvement from non-temporal stores, which keep the output grid from filling the cache. Profile-guided optimization made little difference in the reported tests.

## OpenMP

The solver divides the grid into rows for the OpenMP update. I initialized the grid with the same row schedule so each thread would first touch the memory it later uses, placing those pages near its own core.

At 32 threads, spreading work across the node’s memory regions (`spread`) took **8.83 s**. Keeping the threads close together (`close`) took **19.47 s**. By 112 threads both placements took about **5.6 s**, roughly 27.5 times faster than one thread.

{% include openmp_comparison.liquid %}

The widest relative gap came at 16 threads. With `close`, the same update took **3.5 times as long** as with `spread`. Adding threads sometimes slowed the solver down. With `spread`, runtime rose from 6.37 s at 56 threads to 7.48 s at 84 threads.

My run notes record **200 iterations** for this comparison. The [benchmark script](https://github.com/Jac-Zac/HPC_Final_Project/blob/601e6bafe436257bfc2c062956b6b0a466269707/slurm_files/cineca/openmp_scaling#L13) sets 1,000 iterations by default.

## MPI

Each MPI rank owns one block. It starts sending and receiving edge cells, updates the interior, then waits for the incoming data before updating the border. The highest communication time across ranks peaked at **4.68 s** with six ranks and fell to **0.72 s** with 48 ranks.

{% include figure.liquid path="assets/img/hpc_mpi_time_breakdown.png" class="img-fluid rounded z-depth-1 my-3" alt="The maximum computation time exceeds the maximum communication time at every tested rank count." zoomable=true zoom_original=true caption="The stacked bars show two maxima, which can come from different ranks. The speedup plots use elapsed wall time." %}

For strong scaling, I kept a 50,000 × 50,000 grid and 1,000 iterations fixed. Wall time fell from **178.75 s on one node to 10.67 s on 16 nodes**, a **16.76×** speedup. Both runs used three MPI ranks per node and eight threads per rank. The speedup slightly exceeds the ideal linear factor of 16. I didn’t isolate the cause.

In the weak-scaling runs, I grew the grid with the node count and wall time stayed around **44 s** through 48 ranks.

<div class="row">
<div class="col-sm-6 mt-3 mt-md-0">
{% include figure.liquid path="assets/img/hpc_mpi_strong_speedup.png" sizes="(min-width: 1000px) 470px, (min-width: 576px) 47vw, 95vw" class="img-fluid rounded z-depth-1" alt="MPI strong scaling reaches 16.76 times the three-rank baseline at 48 ranks." zoomable=true zoom_original=true %}
</div>
<div class="col-sm-6 mt-3 mt-md-0">
{% include figure.liquid path="assets/img/hpc_mpi_weak_efficiency.png" sizes="(min-width: 1000px) 470px, (min-width: 576px) 47vw, 95vw" class="img-fluid rounded z-depth-1" alt="MPI weak-scaling efficiency ranges from 98.8 to 101.1 percent across three to 48 ranks." zoomable=true zoom_original=true %}
</div>
</div>
