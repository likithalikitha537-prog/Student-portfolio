const fallbackProjects = [
  {
    title: "Student Result Management System",
    description:
      "A student-focused project for managing academic results, viewing marks, and organizing subject-wise records in a simple and structured interface.",
    stack: "HTML, CSS, Java, SQL",
    demo: "#",
    github: "#",
    category: "web",
    status: "In Progress"
  },
  {
    title: "College Library Management System",
    description:
      "A database-oriented project to manage book records, issue details, return tracking, and student information in an organized system.",
    stack: "Java, SQL, HTML, CSS",
    demo: "#",
    github: "#",
    category: "fullstack",
    status: "Planned"
  },
  {
    title: "Hostel Complaint Management System",
    description:
      "A campus-focused project designed to help students register hostel complaints, track issue status, and improve communication in a simple system.",
    stack: "HTML, CSS, Java, MongoDB",
    demo: "#",
    github: "#",
    category: "web",
    status: "Coming Soon"
  }
];

let projects = [...fallbackProjects];

const projectGrid = document.getElementById("projectGrid");
const filterButtons = Array.from(document.querySelectorAll(".filter"));
const backendStatus = document.getElementById("backendStatus");

const renderProjects = (filter = "all") => {
  if (!projectGrid) return;

  projectGrid.innerHTML = "";
  const visibleProjects = projects.filter(
    (project) => filter === "all" || project.category === filter
  );

  visibleProjects.forEach((project) => {
    const demoLink =
      project.demo && project.demo !== "#"
        ? `<a href="${project.demo}" target="_blank" rel="noreferrer">Live Demo</a>`
        : "";
    const githubLink =
      project.github && project.github !== "#"
        ? `<a href="${project.github}" target="_blank" rel="noreferrer">GitHub</a>`
        : "";
    const actionMarkup =
      demoLink || githubLink
        ? `<div class="links">${demoLink}${githubLink}</div>`
        : `<div class="project-status">${project.status}</div>`;

    const card = document.createElement("article");
    card.className = "card reveal";
    card.innerHTML = `
      <h3>${project.title}</h3>
      <p>${project.description}</p>
      <p class="stack">${project.stack}</p>
      ${actionMarkup}
    `;
    projectGrid.appendChild(card);
  });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
};

const yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.2 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

const loadProjects = async () => {
  try {
    const response = await fetch("/api/projects");
    if (!response.ok) {
      throw new Error("Could not fetch projects from backend.");
    }
    const apiProjects = await response.json();
    if (Array.isArray(apiProjects) && apiProjects.length > 0) {
      projects = apiProjects;
    }
    if (backendStatus) {
      backendStatus.textContent = "Backend status: Connected";
      backendStatus.classList.add("online");
      backendStatus.classList.remove("offline");
    }
  } catch (error) {
    console.error(error);
    projects = [...fallbackProjects];
    if (backendStatus) {
      backendStatus.textContent = "Backend status: Offline (using local data)";
      backendStatus.classList.add("offline");
      backendStatus.classList.remove("online");
    }
  } finally {
    renderProjects();
  }
};

loadProjects();

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter || "all";
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderProjects(filter);
  });
});

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector("nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    nav.classList.toggle("open");
    const expanded = nav.classList.contains("open");
    menuButton.setAttribute("aria-expanded", String(expanded));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (event) => {
    const clickedInsideMenu = nav.contains(event.target) || menuButton.contains(event.target);
    if (!clickedInsideMenu) {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

const toTopButton = document.getElementById("toTop");
const scrollProgressBar = document.getElementById("scrollProgressBar");

const updateScrollProgress = () => {
  if (!scrollProgressBar) return;
  const scrollTop = window.scrollY;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (scrollTop / scrollableHeight) * 100 : 0;
  scrollProgressBar.style.width = `${progress}%`;
};

if (toTopButton) {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 350) {
      toTopButton.classList.add("show");
    } else {
      toTopButton.classList.remove("show");
    }
  });

  toTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

const sectionIds = ["about", "education", "experience", "skills", "projects", "contact"];
const navLinks = Array.from(document.querySelectorAll("nav a"));

const setActiveLink = () => {
  let active = sectionIds[0];
  sectionIds.forEach((id) => {
    const section = document.getElementById(id);
    if (!section) return;
    const bounds = section.getBoundingClientRect();
    if (bounds.top <= 130 && bounds.bottom >= 130) {
      active = id;
    }
  });

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${active}`;
    link.classList.toggle("active", isActive);
  });
};

setActiveLink();
updateScrollProgress();
window.addEventListener("scroll", setActiveLink);
window.addEventListener("scroll", updateScrollProgress);

const contactForm = document.querySelector(".contact-form");
const formStatus = document.getElementById("formStatus");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      message: String(formData.get("message") || "").trim()
    };

    const submitButton = contactForm.querySelector("button[type='submit']");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    if (formStatus) {
      formStatus.textContent = "";
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not send message.");
      }

      contactForm.reset();
      if (formStatus) {
        formStatus.textContent = "Message sent successfully.";
        formStatus.classList.add("success");
        formStatus.classList.remove("error");
      }
    } catch (error) {
      console.error(error);
      if (formStatus) {
        formStatus.textContent = error.message || "Failed to send message.";
        formStatus.classList.add("error");
        formStatus.classList.remove("success");
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
      }
    }
  });
}
