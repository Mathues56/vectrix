(() => {
  "use strict";

  const $ = s => document.querySelector(s);

  const groups = {
    "GETTING STARTED": [
      "introduction",
      "installation",
      "quick-start",
      "cli-reference"
    ],
    "ENGINEERING": [
      "architecture",
      "registry",
      "components",
      "motion",
      "quality"
    ],
    "PROJECT": [
      "contributing",
      "security",
      "roadmap",
      "changelog"
    ]
  };

  const pages = {
    introduction: {
      title: "Interfaces, engineered.",
      label: "Introduction",
      description: "Vectrix is a native web interface engineering library built around reusable components, interactive dashboards and purposeful motion.",
      sections: [
        ["The library", "Explore registered components, complete dashboards and independent interface collections."],
        ["Native web engineering", "Vectrix uses HTML, CSS, JavaScript and SVG without requiring a frontend framework."],
        ["Project status", "The library is under active development. Registration does not imply production approval."]
      ]
    },

    installation: {
      title: "Installation",
      description: "Set up Vectrix locally using Git and Python.",
      sections: [
        ["Requirements", "Git and Python 3. Node.js is used for JavaScript syntax validation."],
        ["Clone the repository", "The Vectrix repository is public; clone it without requesting repository access.",
          "git clone https://github.com/Mathues56/vectrix.git\ncd vectrix"],
        ["Generate the catalog", "Build the searchable component inventory.",
          "python scripts/build_catalog.py"]
      ]
    },

    "quick-start": {
      title: "Quick Start",
      description: "Explore the library directly in your browser.",
      sections: [
        ["Start the server", "Serve the repository locally.",
          "python -m http.server 8000 --bind 127.0.0.1"],
        ["Open the Explorer", "Browse components and inspect their source files."],
        ["Search from the terminal", "Find registered components using the local CLI.",
          "python packages/cli/vectrix.py search chart --limit 5"]
      ]
    },

    "cli-reference": {
      title: "CLI Reference",
      description: "The Vectrix local developer toolkit.",
      sections: [
        ["Library information", "Inspect the repository inventory.",
          "python packages/cli/vectrix.py info"],
        ["Search and discovery", "Search registered components.",
          "python packages/cli/vectrix.py search chart\npython packages/cli/vectrix.py categories"],
        ["Inspect", "Read component metadata.",
          "python packages/cli/vectrix.py inspect travel-horizontal-calendar"],
        ["Export", "Copy source files into a new directory outside the repository.",
          "python packages/cli/vectrix.py add travel-horizontal-calendar --output ../vectrix-components"],
        ["Environment", "Check the local development environment.",
          "python packages/cli/vectrix.py doctor"]
      ]
    },

    architecture: {
      title: "Architecture",
      description: "The source-oriented architecture of Vectrix.",
      sections: [
        ["Source layers", "Dashboards, collections and independently extracted components."],
        ["Registry layer", "Structured manifests document component identities, origins and validation status."],
        ["Application layer", "The Explorer and Documentation Center provide access to the library."],
        ["Developer tools", "Python utilities support discovery, export and static validation."]
      ],
      link: ["Architecture specification", "../../ARCHITECTURE.md"]
    },

    registry: {
      title: "Component Registry",
      label: "Registry",
      description: "The structured index of available components.",
      sections: [
        ["Registry index", "The registry.json file contains registered component identities and manifest references."],
        ["Component identity", "Every component must have a unique identifier."],
        ["Validation metadata", "Approval, browser testing and visual review are tracked separately."]
      ],
      link: ["Open registry", "../../components/registry/registry.json"]
    },

    components: {
      title: "Component Structure",
      label: "Components",
      description: "Inspectable and reusable interface implementations.",
      sections: [
        ["Source files", "Components use a source-oriented directory structure.",
          "component/\n  index.html\n  styles.css\n  script.js\n  component.json\n  README.md"],
        ["Responsive behavior", "Desktop and mobile implementations should preserve functionality and visual hierarchy."],
        ["Dependencies", "Required local files and external resources must be documented."],
        ["Visual references", "Reference images are not distributed as functional component assets."]
      ]
    },

    motion: {
      title: "Motion Engineering",
      label: "Motion",
      description: "Purposeful motion and interaction feedback.",
      sections: [
        ["Principles", "Animation should communicate state, hierarchy or interaction feedback."],
        ["Reduced motion", "Respect the user's motion preferences.",
          "@media (prefers-reduced-motion: reduce) {\n  * {\n    animation: none;\n    transition: none;\n  }\n}"],
        ["Implementation", "Prefer native CSS transitions, animations and browser APIs where appropriate."]
      ]
    },

    quality: {
      title: "Quality Gate",
      description: "Static source integrity and transparent validation.",
      sections: [
        ["Static analysis", "The local quality engine checks registry integrity, manifests, source files and JavaScript syntax."],
        ["Limitations", "Static validation does not establish browser compatibility, accessibility or visual fidelity."],
        ["Geniq anatomical asset", "The original Geniq illustration now ships as an SVG inside each viewer component, so the registry validates with zero warnings."]
      ]
    },

    contributing: {
      title: "Contributing",
      description: "Proposed contribution standards for Vectrix.",
      sections: [
        ["Source preservation", "Preserve existing dashboards and approved component implementations."],
        ["Component registration", "Document identity, origin, dependencies and validation status."],
        ["Original assets", "Only contribute material that can be lawfully distributed."],
        ["Review", "Document adaptations and provide evidence of validation."]
      ]
    },

    security: {
      title: "Security",
      description: "Development security principles.",
      sections: [
        ["Demonstration data", "Do not include real credentials, private records or personal customer information."],
        ["Dependencies", "Review external scripts, fonts, images and network requests."],
        ["Disclosure policy", "GitHub private vulnerability reporting is currently disabled. Do not post exploit details in public issues. Contact the maintainer through the GitHub profile linked on the repository and request a private channel. Enable private reporting before a stable release."]
      ]
    },

    roadmap: {
      title: "Roadmap",
      description: "The development direction of Vectrix.",
      sections: [
        ["Foundation", "Visual identity, repository documentation and component registry."],
        ["Developer experience", "Component Explorer, Source Studio and developer CLI."],
        ["Release preparation", "Dependency review, source ownership audit, licensing and security documentation."],
        ["Public release", "Publish only after the release requirements are satisfied."]
      ]
    },

    changelog: {
      title: "Changelog",
      description: "Development milestones before the first public release.",
      sections: [
        ["Foundation", "Initial interface library, registry and visual identity."],
        ["Explorer V1.1", "Live component previews and custom sorting controls."],
        ["CLI V0.1.0", "Local component inspection and source export."],
        ["Documentation V1", "Integrated documentation interface."]
      ]
    }
  };

  let counts = {
    component: null,
    dashboard: null,
    collection: null
  };

  let toastTimer;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function notify(message) {
    $("#toast").textContent = message;
    $("#toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      $("#toast").hidden = true;
    }, 2400);
  }

  function codeBlock(source) {
    const block = element("div", undefined, "code-block");
    const header = element("div", undefined, "code-header");
    const copy = element("button", "Copy");

    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(source);
        notify("Copied to clipboard");
      } catch {
        notify("Clipboard unavailable");
      }
    };

    header.append(element("span", "SOURCE"), copy);

    const pre = element("pre");
    pre.append(element("code", source));

    block.append(header, pre);
    return block;
  }

  function renderNavigation(current) {
    const navigation = $("#navigation");
    navigation.replaceChildren();

    for (const [group, ids] of Object.entries(groups)) {
      const section = element("div", undefined, "nav-group");

      section.append(element("span", group, "nav-heading"));

      for (const id of ids) {
        const page = pages[id];
        const link = element("a", page.label || page.title, "nav-link");

        link.href = "#" + id;

        if (id === current) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }

        section.append(link);
      }

      navigation.append(section);
    }
  }

  function render() {
    const route = location.hash.slice(1).split("/")[0];
    const current = Object.hasOwn(pages, route)
      ? route : "introduction";

    const page = pages[current];
    const content = $("#content");
    const outline = $("#outline");

    content.replaceChildren();
    outline.replaceChildren();

    renderNavigation(current);

    document.title = (page.label || page.title) + " | Vectrix";

    content.append(
      element("div", "Documentation / " + (page.label || page.title), "breadcrumb"),
      element("h1", page.title),
      element("p", page.description, "lead")
    );

    if (current === "introduction") {
      const stats = element("div", undefined, "stats");

      for (const [name,key] of [
        ["Components","component"],
        ["Dashboards","dashboard"],
        ["Collections","collection"]
      ]) {
        const stat = element("div", undefined, "stat");
        stat.append(
          element("strong", counts[key] ?? "Unknown"),
          element("span", name)
        );
        stats.append(stat);
      }

      content.append(stats);
    }

    page.sections.forEach(([title,text,code],index) => {
      const heading = element("h2", title);

      heading.id = "section-" + index;

      content.append(heading, element("p", text));

      if (code) content.append(codeBlock(code));

      const link = element("a", title);
      link.href = "#" + current + "/" + heading.id;

      outline.append(link);
    });

    if (page.link) {
      const link = element("a", page.link[0], "doc-link");
      link.href = page.link[1];
      content.append(link);
    }

    if (current === "introduction" || current === "quick-start") {
      const link = element("a", "Open Component Explorer", "doc-link");
      link.href = "../explorer/";
      content.append(link);
    }

    const section = location.hash.split("/")[1];

    if (section) {
      document.getElementById(section)?.scrollIntoView();
    } else {
      window.scrollTo(0,0);
    }
  }

  function search() {
    const query = $("#search").value.trim().toLowerCase();
    const results = $("#search-results");
    results.replaceChildren();

    for (const [id,page] of Object.entries(pages)) {
      const text = [
        page.title,
        page.description,
        ...page.sections.flat()
      ].join(" ").toLowerCase();

      if (!text.includes(query)) continue;

      const button = element("button", page.label || page.title, "search-result");

      button.onclick = () => {
        location.hash = id;
        $("#search-dialog").close();
      };

      results.append(button);
    }

    if (!results.children.length) {
      results.append(element("p", "No matching documentation."));
    }
  }

  function openSearch() {
    $("#search-dialog").showModal();
    $("#search").focus();
    search();
  }

  $("#search-button").onclick = openSearch;
  $("#search").oninput = search;
  $("#close-search").onclick = () => $("#search-dialog").close();

  document.addEventListener("keydown", event => {
    if (
      event.key === "/" &&
      !["INPUT","TEXTAREA"].includes(event.target.tagName) &&
      !$("#search-dialog").open
    ) {
      event.preventDefault();
      openSearch();
    }
  });

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("vectrix-theme", theme);
    } catch {}
  }

  $("#theme").onclick = () => {
    setTheme(
      document.documentElement.dataset.theme === "dark"
        ? "light" : "dark"
    );
  };

  try {
    const saved = localStorage.getItem("vectrix-theme");
    if (saved === "light" || saved === "dark") setTheme(saved);
  } catch {}

  window.addEventListener("hashchange", render);

  render();

  fetch("../explorer/catalog.json")
    .then(response => {
      if (!response.ok) throw new Error("Catalog unavailable");
      return response.json();
    })
    .then(catalog => {
      counts = {...counts, ...catalog.counts};
      if (!location.hash || location.hash === "#introduction") render();
    })
    .catch(() => {
      // Inventory remains explicitly unknown.
    });

})();
