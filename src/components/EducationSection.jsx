import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const educationData = [
  {
    institution: "Parul University of Engineering and Technology",
    degree: "B.Tech Computer Science and Engineering and Technology, Vadodara, Gujarat",
    year: "Expected Graduation 2027"
  },
  {
    institution: "Sri Shridi Sai Collage",
    degree: "12th Intermediate",
    year: "2022-2023"
  },
  {
    institution: "Narayana Olympiad",
    degree: "10th Class",
    year: "2020-2021"
  }
];

const chars = '!<>-_\\/[]{}—=+*^?#________';

function ScrambleText({ text, startScramble, delay = 0 }) {
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    if (!startScramble) return;
    
    let interval;
    const timeout = setTimeout(() => {
      let iteration = 0;
      interval = setInterval(() => {
        setDisplayText((prev) => 
          text.split("").map((letter, index) => {
            if (index < iteration) {
              return text[index];
            }
            if (text[index] === ' ') return ' ';
            return chars[Math.floor(Math.random() * chars.length)];
          }).join("")
        );
        
        if (iteration >= text.length) {
          clearInterval(interval);
        }
        iteration += 1 / 3;
      }, 30);
    }, delay);
    
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [text, startScramble, delay]);

  return <span>{displayText}</span>;
}

export default function EducationSection() {
  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const containerRef = useRef(null);
  const [hasRevealed, setHasRevealed] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.edu-card');
      const dots = gsap.utils.toArray('.timeline-dot');
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          onEnter: () => setHasRevealed(true),
        }
      });

      // 1. Tech Timeline Draw line
      tl.fromTo(lineRef.current, 
        { scaleY: 0 }, 
        { scaleY: 1, duration: 1.5, ease: "power3.inOut", transformOrigin: "top center" }
      );

      // 2. Staggered 3D Reveal of cards
      tl.fromTo(cards,
        { 
          opacity: 0, 
          rotationX: -25, 
          y: 60,
          scale: 0.95,
          transformPerspective: 1000
        },
        { 
          opacity: 1, 
          rotationX: 0, 
          y: 0,
          scale: 1,
          duration: 0.8,
          stagger: 0.3,
          ease: "back.out(1.4)"
        },
        "-=1.1"
      );

      // Pop in dots
      tl.fromTo(dots,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, stagger: 0.3, ease: "back.out(2)" },
        "-=1.5"
      );

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // 3. Interactive Hover "Glow & Tilt"
  const handleMouseMove = (e, cardElement) => {
    const rect = cardElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Set custom properties for CSS glow
    cardElement.style.setProperty("--mouse-x", `${x}px`);
    cardElement.style.setProperty("--mouse-y", `${y}px`);
    
    // Tilt calculations
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const percentX = (x - centerX) / centerX;
    const percentY = -((y - centerY) / centerY);
    
    gsap.to(cardElement, {
      rotationX: percentY * 6, // max 6 degrees
      rotationY: percentX * 6,
      duration: 0.4,
      ease: 'power2.out',
      transformPerspective: 1000,
      transformOrigin: 'center center'
    });
  };

  const handleMouseLeave = (e, cardElement) => {
    gsap.to(cardElement, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.7,
      ease: 'power3.out',
    });
  };

  return (
    <section id="education" className="section-shell section-block" ref={sectionRef}>
      <style>{`
        .edu-timeline-container {
          position: relative;
          margin-top: 3rem;
          padding-left: 3rem;
        }
        
        .edu-card {
          position: relative;
          z-index: 1;
        }

        .edu-card::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: radial-gradient(
            500px circle at var(--mouse-x, 0) var(--mouse-y, 0), 
            rgba(116, 242, 206, 0.12),
            transparent 40%
          );
          opacity: 0;
          transition: opacity 300ms ease;
          pointer-events: none;
          z-index: -1;
        }

        .edu-card:hover::after {
          opacity: 1;
        }
          
        @media (max-width: 640px) {
          .edu-timeline-container {
            padding-left: 2rem;
          }
        }
      `}</style>

      <div className="section-heading">
        <p className="eyebrow">Education</p>
        <h2>My academic background.</h2>
      </div>

      <div className="edu-timeline-container" ref={containerRef}>
        {/* Glowing Timeline Line */}
        <div 
          ref={lineRef}
          style={{
            position: 'absolute',
            left: '0.8rem',
            top: '0',
            width: '2px',
            height: '100%',
            background: 'linear-gradient(to bottom, var(--accent), rgba(157, 216, 255, 0.4), transparent)',
            borderRadius: '2px',
            boxShadow: '0 0 15px var(--accent)'
          }}
        />

        <div className="edu-list" style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {educationData.map((item, index) => (
            <div 
              key={index} 
              className="edu-card panel cursor-target" 
              onMouseMove={(e) => handleMouseMove(e, e.currentTarget)}
              onMouseLeave={(e) => handleMouseLeave(e, e.currentTarget)}
            >
              {/* Timeline Dot */}
              <div 
                className="timeline-dot"
                style={{
                  position: 'absolute',
                  left: '-2.55rem',
                  top: '1.6rem', // Center dot to title line mostly
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg)',
                  border: '3px solid var(--accent)',
                  boxShadow: '0 0 12px var(--accent)'
                }}
              />

              <h3 style={{ marginTop: 0, fontSize: '1.4rem' }}>
                <ScrambleText text={item.institution} startScramble={hasRevealed} delay={400 + index * 300} />
              </h3>
              <p style={{ margin: '0.8rem 0 0', color: 'var(--muted)', fontSize: '1rem', lineHeight: '1.6' }}>
                <ScrambleText text={item.degree} startScramble={hasRevealed} delay={400 + index * 300} />
              </p>
              <div style={{ marginTop: '1.2rem' }}>
                 <span className="skill-chip" style={{ color: 'var(--accent)', borderColor: 'rgba(116, 242, 206, 0.3)', background: 'rgba(116, 242, 206, 0.05)' }}>
                   <ScrambleText text={item.year} startScramble={hasRevealed} delay={400 + index * 300} />
                 </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
