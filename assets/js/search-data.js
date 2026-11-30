// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-about",
    title: "About",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-projects",
          title: "Projects",
          description: "Selected research projects in mechanistic interpretability, machine learning, deep learning, and high-performance computing.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "nav-publications",
          title: "Publications",
          description: "My peer-reviewed publications, with abstracts, full text, code, and citation details.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/publications/";
          },
        },{id: "nav-cv",
          title: "CV",
          description: "My curriculum vitae, including research, experience, education, publications, projects, and technical skills.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/cv/";
          },
        },{id: "news-my-team-jsr-placed-3rd-in-the-black-box-track-of-aletheia-s-quest-an-ai-lie-detection-competition-slides",
          title: 'My team, JSR, placed 3rd in the black-box track of Aletheia’s Quest, an...',
          description: "",
          section: "News",},{id: "news-awarded-a-6-000-bluedot-impact-rapid-grant-to-develop-and-test-methods-for-auditing-llm-agents-knowledge-and-beliefs-in-a-partially-observed-cybersecurity-environment",
          title: 'Awarded a $6,000 BlueDot Impact Rapid Grant to develop and test methods for...',
          description: "",
          section: "News",},{id: "projects-implicit-personalization",
          title: 'Implicit Personalization',
          description: "Probing how language models represent user attributes and testing whether steering changes their answers",
          section: "Projects",handler: () => {
              window.location.href = "/projects/01_implicit_personalization/";
            },},{id: "projects-moe-interpretability",
          title: 'MoE Interpretability',
          description: "Using vocabulary tokens to summarize mixture-of-experts outputs and testing candidate experts by zeroing their routing weights",
          section: "Projects",handler: () => {
              window.location.href = "/projects/02_moe_interpretability/";
            },},{id: "projects-bayesianflow",
          title: 'BayesianFlow',
          description: "A flow-matching prototype for estimating pixel-level uncertainty in generated images",
          section: "Projects",handler: () => {
              window.location.href = "/projects/03_bayesianflow/";
            },},{id: "projects-self-attention-kernels",
          title: 'Self-Attention Kernels',
          description: "Causal self-attention on CPU and GPU, with 94× OpenMP speedup from 1 to 128 threads",
          section: "Projects",handler: () => {
              window.location.href = "/projects/04_self_attention_kernels/";
            },},{id: "projects-lora-amp-dora-in-tinygrad",
          title: 'LoRA &amp;amp; DoRA in tinygrad',
          description: "LoRA adapters and a DoRA prototype for tinygrad linear layers",
          section: "Projects",handler: () => {
              window.location.href = "/projects/05_lora_tinygrad/";
            },},{id: "projects-ga-for-neural-network-pruning",
          title: 'GA for Neural Network Pruning',
          description: "Comparing ways to prune whole neurons from a FashionMNIST classifier without retraining",
          section: "Projects",handler: () => {
              window.location.href = "/projects/06_genetic_pruning/";
            },},{id: "projects-parallel-heat-stencil",
          title: 'Parallel Heat Stencil',
          description: "A C heat-diffusion solver using OpenMP within each node and MPI across 16 Leonardo nodes",
          section: "Projects",handler: () => {
              window.location.href = "/projects/07_hpc_stencil/";
            },},{
        id: 'social-cv',
        title: 'CV',
        section: 'Socials',
        handler: () => {
          window.open("/assets/pdf/CV.pdf", "_blank");
        },
      },{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%6A%61%63%7A%61%63%32%30%30%32@%67%6D%61%69%6C.%63%6F%6D", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        handler: () => {
          window.open("https://github.com/Jac-Zac", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        handler: () => {
          window.open("https://www.linkedin.com/in/jacopo-zacchigna", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        handler: () => {
          window.open("https://scholar.google.com/citations?user=hUr0ypMAAAAJ", "_blank");
        },
      },{
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },];
