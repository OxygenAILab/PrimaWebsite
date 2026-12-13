import { useEffect, useRef } from "react";

export default function PageMotion() {
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const progress = progressRef.current;
    if (!progress) return;

    let frame = 0;
    const sync = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const reveal = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    };
    const observer = new IntersectionObserver(reveal, {
      threshold: 0,
      rootMargin: "0px 0px -8% 0px",
    });
    const halfViewportObserver = new IntersectionObserver(reveal, {
      threshold: 0,
      rootMargin: "0px 0px -50% 0px",
    });

    const parents = new Map<Element, number>();
    const bound = new WeakSet<HTMLElement>();
    const register = (root: ParentNode) => {
      const candidates = [
        ...(root instanceof HTMLElement && root.matches(".reveal") ? [root] : []),
        ...root.querySelectorAll<HTMLElement>(".reveal"),
      ];
      candidates.forEach((element) => {
        if (bound.has(element)) return;
        bound.add(element);
        element.dataset.revealBound = "true";
        const parent = element.parentElement ?? document.body;
        const index = parents.get(parent) ?? 0;
        parents.set(parent, index + 1);
        element.style.setProperty("--reveal-delay", `${Math.min(index * 70, 280)}ms`);
        const targetObserver = element.hasAttribute("data-reveal-at-half")
          ? halfViewportObserver
          : observer;
        targetObserver.observe(element);
      });
    };

    document.documentElement.classList.add("motion-ready");
    register(document);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) register(node);
          else if (node.parentElement) register(node.parentElement);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      document.documentElement.classList.remove("motion-ready");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
      halfViewportObserver.disconnect();
    };
  }, []);

  return <div className="scroll-progress" ref={progressRef} aria-hidden="true" />;
}
