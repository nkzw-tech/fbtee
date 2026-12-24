import { Button, DropdownMenu, Holo } from '@nkzw/design';
import { ArrowRightIcon } from '@phosphor-icons/react/ArrowRight';
import { BookOpenIcon } from '@phosphor-icons/react/BookOpen';
import { CaretDownIcon } from '@phosphor-icons/react/CaretDown';
import { GithubLogoIcon } from '@phosphor-icons/react/GithubLogo';
import { TranslateIcon } from '@phosphor-icons/react/Translate';
import { fbs, useLocaleContext } from 'fbtee';
import { type ReactNode, useLayoutEffect } from 'react';
import AvailableLanguages, {
  getLocaleDirection,
  type AvailableLocale,
} from './AvailableLanguages.tsx';
import Command from './Command.tsx';
import Demo, { useExample } from './Demo.tsx';
import Guide from './Guide.tsx';
import logo from './nakazawa.svg';
import Ribbon from './Ribbon.tsx';

const github = 'https://github.com/nkzw-tech/fbtee';
const languages = [...AvailableLanguages].map(([value, label]) => ({ label, value }));

function MaintainerLink({ children }: { children: ReactNode }) {
  return (
    <a className="maintainer" data-nkzw-motion="subtle" dir="ltr" href="https://nakazawa.tech">
      <img alt="" height="28" src={logo} width="28" />
      {children}
    </a>
  );
}

function SiteLanguage() {
  const { locale, setLocale } = useLocaleContext();
  const label = fbs('Change language', 'Locale switcher button');
  return (
    <DropdownMenu
      action={(next) => {
        setLocale(next);
        localStorage.setItem('fbtee:locale', next);
      }}
      align="end"
      items={languages}
      label={label}
      trigger={
        <Button aria-label={label} className="language" icon={<TranslateIcon />} variant="quiet">
          <bdi>{AvailableLanguages.get(locale as AvailableLocale)?.split(' (')[0]}</bdi>
          <CaretDownIcon weight="bold" />
        </Button>
      }
      value={locale}
    />
  );
}

export default function App() {
  const { locale } = useLocaleContext();
  const example = useExample();
  useLayoutEffect(() => {
    document.documentElement.lang = locale === 'fb-HX' ? 'en' : locale;
    document.documentElement.dir = getLocaleDirection(locale);
  }, [locale]);

  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="brand" dir="ltr" href="#">
            <img alt="" height="36" src="/favicon.svg" width="36" />
            <Holo>fbtee</Holo>
          </a>
          <nav>
            <a href="#example">
              <fbt desc="Example link">Example</fbt>
            </a>
            <a href="#getting-started">
              <fbt desc="Headline">Getting started</fbt>
            </a>
            <a href="#app-setup">
              <fbt desc="Headline">Usage guide</fbt>
            </a>
          </nav>
          <a aria-label={fbs('Usage guide', 'Headline')} className="guideLink" href="#guide">
            <BookOpenIcon size={21} />
          </a>
          <SiteLanguage />
          <a aria-label="GitHub" className="github" href={github}>
            <GithubLogoIcon size={24} weight="fill" />
          </a>
        </div>
      </header>
      <main className="wrap">
        <div className="hero">
          <div className="intro">
            <h1>
              <fbt desc="Hero headline">
                Translations <span>in your JSX.</span>
              </fbt>
            </h1>
            <p>
              <fbt desc="Framework overview">
                fbtee extracts translatable text directly from your JavaScript and React code
                without translation keys.
              </fbt>
            </p>
            <div className="actions">
              <a
                className="nkzw-button"
                data-nkzw-motion="subtle"
                data-size="large"
                href="#getting-started"
              >
                <fbt desc="Get started button label">Get started</fbt>
                <ArrowRightIcon weight="bold" />
              </a>
              <Command text="npm install fbtee" />
            </div>
          </div>
          <Ribbon changeLanguage={example.changeLanguage} locale={example.runtime.locale} />
        </div>
        <Demo {...example} />
        <Guide />
      </main>
      <footer className="wrap" id="footer">
        <a className="brand" dir="ltr" href="#">
          <img alt="" height="28" src="/favicon.svg" width="28" />
          fbtee
        </a>
        <span>
          <fbt desc="Footer credit">
            Originally created by <bdi>Facebook</bdi> • Maintained by{' '}
            <MaintainerLink>Nakazawa Tech</MaintainerLink>
          </fbt>
        </span>
      </footer>
    </>
  );
}
