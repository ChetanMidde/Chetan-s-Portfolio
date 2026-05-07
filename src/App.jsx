import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import GridScan from './components/GridScan';
import PillNav from './components/PillNav';
import TargetCursor from './components/TargetCursor';
import EducationSection from './components/EducationSection';

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' }
];

const skillCategories = [
  {
    category: 'Languages',
    skills: ['JavaScript', 'Python', 'C++', 'Java']
  },
  {
    category: 'Frameworks',
    skills: ['React', 'Node.js', 'Django']
  },
  {
    category: 'Databases',
    skills: ['SQL', 'MongoDB']
  },
  {
    category: 'Tools',
    skills: ['Git', 'Docker', 'VS Code', 'Eclipse', 'IntelliJ']
  }
];

const projects = [
  {
    title: 'HireGrade – AI-Powered Resume Screening & Candidate Ranking System',
    description: 'HireGrade is an AI-driven recruitment platform that automates resume screening and candidate evaluation. It uses Natural Language Processing (NLP) to extract key information from resumes, match candidates against job descriptions, and rank them based on relevance and skills. The system helps recruiters reduce manual effort, improve hiring efficiency, and make data-driven decisions through intelligent scoring and analytics dashboards.',
    tags: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'NLP', 'Python', 'REST APIs'],
    link: 'https://github.com/ChetanMidde/HireGrade'
  },
  {
    title: 'AI Smart Email Classifier – Intelligent Email Sorting & Prioritization System',
    description: 'An AI-powered email classification system that automatically categorizes incoming emails into labels such as spam, important, promotions, and work-related messages. The system leverages machine learning and NLP techniques to analyze email content and prioritize messages based on urgency. It improves productivity by reducing inbox clutter and ensuring critical emails are addressed promptly.',
    tags: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'Machine Learning', 'NLP', 'Python'],
    link: 'https://github.com/ChetanMidde/AI-Smart-Email-Classifier'
  },
  {
    title: 'SmartCrop – Precision Farming Assistant',
    description: 'SmartCrop is an AI-based agricultural support system designed to assist migrant farmers in making informed farming decisions. It provides crop recommendations based on soil type, weather conditions, and location data. The platform also offers irrigation guidance, seasonal insights, and farming tips, helping farmers increase yield and reduce resource wastage through data-driven agriculture practices.',
    tags: ['HTML', 'CSS', 'JavaScript', 'MongoDB', 'Python', 'Machine Learning', 'Weather API'],
    link: 'https://github.com/ChetanMidde/SmartCrop'
  },
  {
    title: 'SmartNotes – Digital Note Management',
    description: 'SmartNotes is a web-based platform that allows users to upload, manage, and organize digital notes efficiently. It supports PDF handling and includes an OCR feature to convert handwritten notes into editable text and downloadable PDFs. Built using the MERN stack, it integrates tools like Tesseract.js for text extraction and provides a simple, user-friendly interface for seamless note management.',
    tags: ['HTML', 'CSS', 'JavaScript', 'MongoDB', 'Multer', 'Tesseract.js', 'PDFKit'],
    link: 'https://github.com/ChetanMidde/SmartNotes'
  }
];

const contactLinks = [
  { label: 'Email', value: 'chetanmidde1@gmail.com', href: 'mailto:chetanmidde1@gmail.com' },
  { label: 'Phone', value: '+91 7032688265', href: 'tel:+917032688265' },
  { label: 'LinkedIn', value: 'Chetan Midde', href: 'https://www.linkedin.com/in/chetan-midde-335189326/' },
  { label: 'GitHub', value: 'ChetanMidde', href: 'https://github.com/ChetanMidde' }
];

export default function App() {
  const [activeHref, setActiveHref] = useState('#home');
  const appRef = useRef(null);
  const gridscanBgRef = useRef(null);
  const topbarRef = useRef(null);
  const heroFrameRef = useRef(null);
  const heroCopyRef = useRef(null);
  const profilePanelRef = useRef(null);

  useEffect(() => {
    const sections = navItems
      .map(item => document.querySelector(item.href))
      .filter(Boolean);

    if (sections.length === 0) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      entries => {
        const current = entries
          .filter(entry => entry.isIntersecting)
          .sort((left, right) => Math.abs(left.boundingClientRect.top) - Math.abs(right.boundingClientRect.top))[0];

        if (current) {
          setActiveHref(`#${current.target.id}`);
        }
      },
      {
        rootMargin: '-45% 0px -45% 0px',
        threshold: [0.2, 0.5, 0.8]
      }
    );

    sections.forEach(section => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !appRef.current) {
      return undefined;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const context = gsap.context(() => {
      const heroItems = heroCopyRef.current?.querySelectorAll('[data-hero-reveal]') ?? [];
      const chips = heroCopyRef.current?.querySelectorAll('.info-chip') ?? [];
      const profileImage = profilePanelRef.current?.querySelector('.profile-image');

      const timeline = gsap.timeline({
        defaults: {
          ease: 'power3.out'
        }
      });

      timeline
        .fromTo(
          gridscanBgRef.current,
          {
            opacity: 0,
            scale: 1.08,
            filter: 'blur(18px)'
          },
          {
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            duration: 1.2
          }
        )
        .fromTo(
          topbarRef.current,
          {
            opacity: 0,
            y: -28
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.72
          },
          0.16
        )
        .fromTo(
          heroFrameRef.current,
          {
            opacity: 0,
            y: 24
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.78
          },
          0.24
        )
        .fromTo(
          heroItems,
          {
            opacity: 0,
            y: 34
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.78,
            stagger: 0.11
          },
          0.34
        )
        .fromTo(
          chips,
          {
            opacity: 0,
            y: 18,
            scale: 0.96
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.08
          },
          0.72
        )
        .fromTo(
          profilePanelRef.current,
          {
            opacity: 0,
            x: 52,
            rotateY: -10,
            transformOrigin: 'right center'
          },
          {
            opacity: 1,
            x: 0,
            rotateY: 0,
            duration: 0.92
          },
          0.44
        );

      if (profileImage) {
        timeline.fromTo(
          profileImage,
          {
            scale: 1.08
          },
          {
            scale: 1,
            duration: 1.08
          },
          0.54
        );
      }
    }, appRef);

    return () => context.revert();
  }, []);

  return (
    <div ref={appRef} className="app-shell">
      <TargetCursor spinDuration={2} hideDefaultCursor parallaxOn hoverDuration={0.2} />
      <div ref={gridscanBgRef} className="page-gridscan-bg" aria-hidden="true">
        <GridScan
          className="page-gridscan"
          sensitivity={0.55}
          lineThickness={1.8}
          linesColor="#b59cff"
          gridScale={0.24}
          scanColor="#ff8cf7"
          scanOpacity={0.92}
          enablePost
          bloomIntensity={1.35}
          chromaticAberration={0.0045}
          noiseIntensity={0.022}
        />
      </div>

      <header ref={topbarRef} className="topbar-wrap">
        <PillNav
          logoAlt="Chetan Midde"
          logoText="CM"
          logoHref="#home"
          items={navItems}
          activeHref={activeHref}
          className="portfolio-pill-nav"
          ease="power2.easeOut"
          baseColor="#edf6f8"
          pillColor="#74f2ce"
          hoveredPillTextColor="#082027"
          pillTextColor="#082027"
          initialLoadAnimation={false}
        />
      </header>

      <main>
        <section id="home" className="section-shell hero-section">
          <div ref={heroFrameRef} className="hero-frame">
            <div className="hero-inner">
              <div ref={heroCopyRef} className="hero-copy">
                <p className="eyebrow" data-hero-reveal>
                  Portfolio
                </p>
                <h1 className="hero-title" data-hero-reveal>
                  Chetan Midde
                </h1>
                <p className="hero-text" data-hero-reveal>
                  Creative Developer & Problem Solver
                </p>

                <div className="hero-actions" data-hero-reveal style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <a className="primary-button cursor-target" href="/Chetan_Resume.pdf" target="_blank" rel="noreferrer" style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12 18V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M9 15L12 18L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Download Resume
                  </a>
                  <a
                    className="secondary-button cursor-target"
                    href="#projects"
                  >
                    View Projects
                  </a>
                </div>

                <div className="info-row" data-hero-reveal>
                  <span className="info-chip">B.Tech CSE</span>
                  <span className="info-chip">Parul University</span>
                  <span className="info-chip">Expected 2027</span>
                </div>
              </div>

              <aside ref={profilePanelRef} className="profile-panel cursor-target">
                <div className="profile-image-wrap">
                  <img src="https://i.ibb.co/Rp1Knk7Y/Whats-App-Image-2025-08-21-at-14-01-29-1d695853.jpg" alt="Chetan Midde" className="profile-image" />
                </div>
                <div className="profile-copy">
                  <p className="panel-label">About Me</p>
                  <h2>Creative Developer & Problem Solver</h2>
                  <p>
                    Hello! I'm Chetan Midde, a passionate developer building interactive experiences.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section id="about" className="section-shell section-block">
          <div className="section-heading">
            <p className="eyebrow">About</p>
            <h2>Creative Developer & Problem Solver</h2>
            <p>
              Hello! I'm Chetan Midde, a passionate developer with a knack for creating unique and interactive experiences. My journey in tech has been driven by a curiosity to build things that solve problems and bring ideas to life. This portfolio is a showcase of my skills and projects, built with a focus on modern web standards and a bit of creative flair.
            </p>
          </div>
        </section>

        <section id="skills" className="section-shell section-block">
          <div className="section-heading">
            <p className="eyebrow">Skills</p>
            <h2>My technical toolkit.</h2>
            <p>
              The languages, frameworks, and tools I use to build applications and websites.
            </p>
          </div>

          <div className="two-column-grid">
            {skillCategories.map(cat => (
              <div key={cat.category} className="panel cursor-target">
                <p className="panel-label">{cat.category}</p>
                <div className="skill-cloud" style={{ marginTop: '1rem' }}>
                  {cat.skills.map(skill => (
                    <span key={skill} className="skill-chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <EducationSection />

        <section id="projects" className="section-shell section-block">
          <div className="section-heading">
            <p className="eyebrow">Projects</p>
            <h2>Work I can keep expanding with real links and case studies.</h2>
          </div>

          <div className="project-grid">
            <style>{`
              .flip-card {
                background-color: transparent;
                perspective: 1200px;
                height: 420px; /* Crucial: Fixed height ensures the hover hitbox never collapses! */
                width: 100%;
              }
              .flip-card-inner {
                position: relative;
                width: 100%;
                height: 100%;
                transition: transform 0.65s cubic-bezier(0.23, 1, 0.32, 1);
                transform-style: preserve-3d;
              }
              .flip-card:hover .flip-card-inner {
                transform: rotateY(180deg);
              }
              .flip-card-front, .flip-card-back {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                -webkit-backface-visibility: hidden;
                backface-visibility: hidden;
                display: flex;
                flex-direction: column;
                /* Crucial Fix: 3D rotation clips/bugs heavily with backdrop-filter glassmorphism. Use solid colors. */
                backdrop-filter: none !important;
                background-color: #0b1820 !important; 
                border-radius: 1.6rem;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
              }
              .flip-card-front {
                transform: rotateY(0deg);
                z-index: 2;
                padding: 1.5rem;
              }
              .flip-card-back {
                transform: rotateY(180deg);
                overflow-y: auto;
                z-index: 1;
                padding: 1.5rem;
                border-color: rgba(116, 242, 206, 0.4) !important;
              }
              .flip-card-back::-webkit-scrollbar {
                width: 4px;
              }
              .flip-card-back::-webkit-scrollbar-thumb {
                background: var(--accent);
                border-radius: 4px;
              }
            `}</style>
            {projects.map(project => (
              <div key={project.title} className="flip-card cursor-target">
                <div className="flip-card-inner">
                  {/* Front Side */}
                  <article className="panel flip-card-front project-card">
                    <p className="panel-label">Project</p>
                    <h3 style={{ marginBottom: '1rem' }}>{project.title}</h3>
                    <div className="skill-cloud" style={{ margin: 'auto 0 0' }}>
                      {project.tags.map(tag => (
                        <span key={tag} className="skill-chip" style={{ fontSize: '0.8rem', padding: '0.4rem 0.7rem' }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                  
                  {/* Back Side */}
                  <article className="panel flip-card-back project-card">
                    <p className="panel-label">Description</p>
                    <h3 style={{ marginBottom: '1rem' }}>{project.title}</h3>
                    <p style={{ fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>{project.description}</p>
                    {project.link && (
                      <a href={project.link} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 'auto', color: 'var(--accent)', fontWeight: 'bold', paddingTop: '1rem' }}>
                        View Project →
                      </a>
                    )}
                  </article>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="section-shell section-block contact-section">
          <div className="section-heading">
            <p className="eyebrow">Contact & Enquiries</p>
            <h2>Let's connect.</h2>
            <p>
              Reach out for internships, collaborations, or frontend opportunities.
            </p>
            <div style={{ marginTop: '0.8rem' }}>
              <a href="/Chetan_Resume.pdf" target="_blank" rel="noreferrer" className="primary-button cursor-target" style={{ display: 'inline-flex', gap: '0.5rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                View Resume
              </a>
            </div>
          </div>

          <div className="two-column-grid">
            <div className="panel cursor-target">
              <p className="panel-label">Direct Links</p>
              <div className="contact-list">
                {contactLinks.map(item => (
                  <a
                    key={item.label}
                    className="contact-link cursor-target"
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                  >
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </a>
                ))}
              </div>
            </div>

            <div className="panel panel-callout cursor-target">
              <p className="panel-label">Quick Enquiries</p>
              <h3>Send me a message</h3>
              <form action="https://formspree.io/f/mwpqgkbr" method="POST" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginTop: '1rem' }} onSubmit={(e) => {
                e.preventDefault();
                const form = e.target;
                const button = form.querySelector('button');
                button.textContent = 'Sending...';
                button.disabled = true;
                fetch(form.action, {
                  method: form.method,
                  body: new FormData(form),
                  headers: { 'Accept': 'application/json' }
                }).then(res => {
                  if(res.ok) {
                    form.reset();
                    button.textContent = 'Message Sent!';
                  } else {
                    button.textContent = 'Error sending';
                  }
                  setTimeout(() => { button.textContent = 'Send Message'; button.disabled = false; }, 3000);
                }).catch(() => {
                  button.textContent = 'Error sending';
                  setTimeout(() => { button.textContent = 'Send Message'; button.disabled = false; }, 3000);
                });
              }}>
                <input type="text" name="name" placeholder="Your Name" required style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--line)', background: 'rgba(255,255,255,0.05)', color: 'var(--text)', outline: 'none' }} />
                <input type="email" name="email" placeholder="Your Email" required style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--line)', background: 'rgba(255,255,255,0.05)', color: 'var(--text)', outline: 'none' }} />
                <textarea name="message" placeholder="Your Message" rows="4" required style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--line)', background: 'rgba(255,255,255,0.05)', color: 'var(--text)', resize: 'vertical', outline: 'none' }}></textarea>
                <button type="submit" className="primary-button cursor-target" style={{ border: 'none', width: '100%' }}>Send Message</button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="section-shell footer">
        <p>&copy; {new Date().getFullYear()} Chetan Midde. All rights reserved.</p>
      </footer>
    </div>
  );
}
