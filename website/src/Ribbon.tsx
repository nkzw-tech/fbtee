import { Button } from '@nkzw/design';
import { lazy, startTransition, Suspense, useEffect, useRef, useState } from 'react';

const Warp = lazy(async () => ({ default: (await import('@paper-design/shaders-react')).Warp }));

// These samples stay in their own languages when the page changes locale.
const greetings = [
  ['fr-FR', 'Bonjour !'],
  ['ja-JP', 'こんにちは！'],
  ['es-419', '¡Hola!'],
] as const;

function RibbonInk() {
  const ref = useRef<HTMLDivElement>(null);
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    let supported: boolean | undefined;
    let visible = false;
    function update() {
      if (visible && motion.matches && supported === undefined) {
        const gl = document.createElement('canvas').getContext('webgl2');
        supported = !!gl;
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      }
      setAnimate(visible && motion.matches && !!supported);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(ref.current!);
    motion.addEventListener('change', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', update);
    };
  }, []);
  return (
    <div aria-hidden className="ribbon-ink" ref={ref}>
      {animate && (
        <Suspense fallback={null}>
          <Warp
            colors={['#5a30ee', '#44c3ff', '#5145fa', '#bfa6ff', '#9347ff']}
            distortion={0.33}
            height="100%"
            maxPixelCount={800_000}
            shape="stripes"
            shapeScale={0.35}
            softness={0.65}
            speed={0.65}
            swirl={0.55}
            swirlIterations={7}
            width="100%"
          />
        </Suspense>
      )}
    </div>
  );
}

export default function Ribbon({
  changeLanguage,
  locale,
}: {
  changeLanguage: (language: string) => void;
  locale: string;
}) {
  return (
    <div className="ribbon" dir="ltr">
      <RibbonInk />
      {greetings.map(([language, text]) => (
        <Button
          aria-controls="example"
          aria-pressed={locale === language}
          className="hello"
          key={language}
          lang={language}
          motion="playful"
          onClick={() => {
            startTransition(() => changeLanguage(language));
            document.getElementById('example')?.scrollIntoView({ block: 'nearest' });
          }}
        >
          {text}
        </Button>
      ))}
    </div>
  );
}
