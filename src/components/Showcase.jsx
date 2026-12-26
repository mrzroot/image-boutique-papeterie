import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { chapters } from "../data/catalog";

export default function Showcase({ lang, onSelectCategory }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const root = useRef(null);
  const start = useRef(null);
  const fa = lang === "fa";
  const Next = fa ? ArrowLeft : ArrowRight;
  const Prev = fa ? ArrowRight : ArrowLeft;
  const chapter = chapters[index];
  const [title, description, label] = chapter[lang];
  const select = i => {
    setPlaying(false);
    setIndex((i + chapters.length) % chapters.length);
  };

  useEffect(() => {
    if (!playing) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => setPlaying(false);
    motion.addEventListener("change", stop);
    const panel = root.current;
    const observer = new IntersectionObserver(([entry]) => {
      panel.classList.toggle("offstage", !entry.isIntersecting);
    });
    observer.observe(panel);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", stop);
    };
  }, [playing]);

  return (
    <section ref={root} className="showcase" style={{ "--ground": chapter.color }}
      aria-label={fa ? "ویترین فروشگاه" : "Featured collections"}
      onFocus={event => { if (!event.target.closest(".transport") && event.target.matches(":focus-visible")) setPlaying(false); }}
      onTouchStart={e => { start.current = e.touches[0]; }}
      onTouchEnd={e => {
        const end = e.changedTouches[0];
        if (!start.current || e.touches.length) return;
        const dx = end.clientX - start.current.clientX;
        if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.current.clientY))) {
          select(index + Math.sign(dx) * (fa ? 1 : -1));
        }
      }}>
      <div className="exposure" aria-hidden="true">
        {chapters.map((scene, i) => (
          <img key={scene.image} src={"./images/" + scene.image + ".webp"} alt=""
            fetchPriority={i === 0 ? "high" : "low"} data-active={index === i} />
        ))}
      </div>
      <div className="edition" aria-live={playing ? "off" : "polite"}>
        <div key={chapter.image}>
          <span className="chapter" dir="ltr">N° 0{index + 1}　 /　 {["JOURNALS","WRITING","GIFTING"][index]}</span>
          <h1>{title}</h1>
          <svg className="flourish" viewBox="0 0 220 20" fill="none" aria-hidden="true">
            <path pathLength="1" stroke="currentColor" strokeWidth="1.4" d="M216 12C135 -2 29 1 4 15Q4 18 17 16C84 6 154 6 199 16" />
          </svg>
          <p>{description}</p>
          <div className="edition-actions">
            <a href="#/shop" onClick={() => onSelectCategory(chapter.category)}>{label} <Next size={19}/></a>
            <a href="#/shop" onClick={() => onSelectCategory("all")}>{fa ? "همهٔ محصولات" : "Shop all"}</a>
          </div>
        </div>
        <div className="chapter-controls">
          <button type="button" aria-label={fa ? "مجموعهٔ قبل" : "Previous collection"} onClick={() => select(index - 1)}><Prev size={18}/></button>
          {chapters.map((scene,i) => (
            <button type="button" key={scene.image} className="tick" onClick={() => select(i)}
              aria-label={scene[lang][0]} aria-current={i === index ? "true" : undefined}>
              <span className={playing ? "playing" : ""} onAnimationEnd={event => {
                if (playing && i === index && event.animationName === "chapterTime") setIndex((i + 1) % chapters.length);
              }}/>
            </button>
          ))}
          <button type="button" aria-label={fa ? "مجموعهٔ بعد" : "Next collection"} onClick={() => select(index + 1)}><Next size={18}/></button>
          <button type="button" className="transport" onClick={() => setPlaying(!playing)}
            aria-label={playing ? (fa ? "توقف نمایش" : "Pause slideshow") : (fa ? "پخش خودکار" : "Play slideshow")}>
            {playing ? <Pause size={16}/> : <Play size={16}/>}
          </button>
        </div>
      </div>
    </section>
  );
}
